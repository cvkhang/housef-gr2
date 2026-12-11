import { useEffect, useRef } from 'react';
import { AlertCircle, ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import Button from './Button';
import EmptyState from './EmptyState';
import Skeleton from './Skeleton';

/**
 * Bảng dữ liệu (DESIGN.md mục 6.3).
 *
 * columns: [{
 *   key, header,
 *   align?: 'left' | 'right',     // số và tiền căn phải
 *   numeric?: boolean,            // căn phải + tabular-nums
 *   width?: string,               // lớp Tailwind, ví dụ 'w-32'
 *   sortable?: boolean,
 *   render?: (row) => node,       // mặc định: row[key]
 *   truncate?: boolean,           // cắt bằng …, rê chuột hiện đầy đủ (mặc định true với chữ)
 * }]
 * data, rowKey: (row) => key
 * footer: { [columnKey]: node } — dòng tổng cộng
 * loading, error (chuỗi), onRetry
 * empty: { icon, title, description, action }
 * sort: { key, direction: 'asc' | 'desc' }, onSortChange(nextSort)
 *   → lưu sort trên URL bằng lib/use-search-param-state.
 * selectable, selectedKeys (Set), onSelectionChange(Set), bulkActions (node)
 * rowActions: (row) => node — nút ghost chỉ có icon, ở cột cuối
 * onRowClick: (row) => void
 * mobileItem: (row) => node — dưới 768 px bảng chuyển thành danh sách.
 * stickyFirstColumn: cố định cột đầu khi cuộn ngang (mặc định true).
 * maxHeight: lớp Tailwind giới hạn chiều cao để tiêu đề dính khi cuộn trong bảng.
 */
export default function Table({
  columns,
  data = [],
  rowKey = (row) => row.id,
  footer,
  loading = false,
  error = null,
  onRetry,
  empty,
  sort,
  onSortChange,
  selectable = false,
  selectedKeys,
  onSelectionChange,
  bulkActions,
  rowActions,
  onRowClick,
  mobileItem,
  stickyFirstColumn = true,
  maxHeight,
  caption,
  className = '',
}) {
  const selected = selectedKeys ?? new Set();
  const allKeys = data.map(rowKey);
  const allSelected = allKeys.length > 0 && allKeys.every((k) => selected.has(k));
  const someSelected = allKeys.some((k) => selected.has(k));

  const toggleAll = () => onSelectionChange?.(allSelected ? new Set() : new Set(allKeys));
  const toggleOne = (key) => {
    const next = new Set(selected);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    onSelectionChange?.(next);
  };

  const colCount = columns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0);
  const showRows = !loading && !error && data.length > 0;

  return (
    <div className={`rounded-md border border-border bg-surface ${className}`}>
      {selectable && selected.size > 0 && (
        <div className="flex flex-wrap items-center gap-3 border-b border-border bg-brand-soft px-3 py-2">
          <span className="text-sm font-medium text-text">Đã chọn {selected.size}</span>
          <div className="flex flex-wrap gap-2">{bulkActions}</div>
          <Button variant="ghost" size="sm" className="ml-auto" onClick={() => onSelectionChange?.(new Set())}>
            Bỏ chọn
          </Button>
        </div>
      )}

      {/* Danh sách trên điện thoại */}
      {mobileItem && (
        <div className="md:hidden">
          {showRows ? (
            <ul className="divide-y divide-border">
              {data.map((row) => (
                <li key={rowKey(row)}>
                  {onRowClick ? (
                    <button
                      type="button"
                      onClick={() => onRowClick(row)}
                      className="block min-h-11 w-full cursor-pointer px-4 py-3 text-left hover:bg-subtle"
                    >
                      {mobileItem(row)}
                    </button>
                  ) : (
                    <div className="px-4 py-3">{mobileItem(row)}</div>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            loading ? (
              <ul aria-hidden="true" className="divide-y divide-border">
                {Array.from({ length: 4 }).map((_, i) => (
                  <li key={i} className="flex flex-col gap-2 px-4 py-3">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3.5 w-1/3" />
                  </li>
                ))}
              </ul>
            ) : (
              <TableState error={error} onRetry={onRetry} empty={empty} />
            )
          )}
          {showRows && footer && (
            <dl className="flex flex-col gap-1 border-t border-border-strong px-4 py-3">
              {columns
                .filter((c) => alignOf(c) === 'right' && footer[c.key] !== undefined)
                .map((c) => (
                  <div key={c.key} className="flex justify-between gap-4">
                    <dt className="font-semibold text-text">
                      {columns.find((x) => alignOf(x) !== 'right' && footer[x.key] !== undefined) ? (
                        <>
                          {footer[columns.find((x) => alignOf(x) !== 'right' && footer[x.key] !== undefined).key]}
                          <span className="font-normal text-text-secondary"> · {c.header}</span>
                        </>
                      ) : (
                        c.header
                      )}
                    </dt>
                    <dd className="font-semibold text-text tabular-nums">{footer[c.key]}</dd>
                  </div>
                ))}
            </dl>
          )}
        </div>
      )}

      {/* Bảng từ 768 px (hoặc mọi cỡ nếu không có mobileItem) */}
      <div className={`${mobileItem ? 'hidden md:block' : ''} overflow-auto rounded-md ${maxHeight ?? ''}`}>
        <table className="w-full border-separate border-spacing-0 text-sm">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr>
              {selectable && (
                <th scope="col" className={`${TH} w-10 ${stickyFirstColumn ? 'left-0 z-20' : ''}`}>
                  <Checkbox
                    checked={allSelected}
                    indeterminate={!allSelected && someSelected}
                    onChange={toggleAll}
                    label="Chọn tất cả"
                    disabled={!showRows}
                  />
                </th>
              )}
              {columns.map((col, i) => (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={sort?.key === col.key ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined}
                  className={[
                    TH,
                    alignOf(col) === 'right' ? 'text-right' : 'text-left',
                    col.width ?? '',
                    stickyFirstColumn && i === 0 ? `${selectable ? 'left-10' : 'left-0'} z-20` : '',
                  ].join(' ')}
                >
                  {col.sortable && onSortChange ? (
                    <SortButton col={col} sort={sort} onSortChange={onSortChange} />
                  ) : (
                    col.header
                  )}
                </th>
              ))}
              {rowActions && (
                <th scope="col" className={`${TH} w-px`}>
                  <span className="sr-only">Thao tác</span>
                </th>
              )}
            </tr>
          </thead>

          <tbody>
            {loading &&
              Array.from({ length: 5 }).map((_, r) => (
                <tr key={`skeleton-${r}`} className="h-10">
                  {Array.from({ length: colCount }).map((__, c) => (
                    <td key={c} className={TD}>
                      <Skeleton className="h-3.5 w-full max-w-40" />
                    </td>
                  ))}
                </tr>
              ))}

            {!loading && (error || data.length === 0) && (
              <tr>
                <td colSpan={colCount} className="border-b border-border">
                  <TableState error={error} onRetry={onRetry} empty={empty} />
                </td>
              </tr>
            )}

            {showRows &&
              data.map((row) => {
                const key = rowKey(row);
                const isSelected = selected.has(key);
                return (
                  <tr
                    key={key}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={[
                      'group h-10 transition-colors duration-150 ease-out',
                      isSelected ? 'bg-brand-soft' : 'hover:bg-subtle',
                      onRowClick ? 'cursor-pointer' : '',
                    ].join(' ')}
                  >
                    {selectable && (
                      <td
                        className={`${TD} w-10 ${stickyFirstColumn ? `sticky left-0 z-10 ${stickyBg(isSelected)}` : ''}`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Checkbox checked={isSelected} onChange={() => toggleOne(key)} label="Chọn dòng" />
                      </td>
                    )}
                    {columns.map((col, i) => (
                      <Cell
                        key={col.key}
                        col={col}
                        row={row}
                        sticky={stickyFirstColumn && i === 0}
                        stickyLeft={selectable ? 'left-10' : 'left-0'}
                        selected={isSelected}
                      />
                    ))}
                    {rowActions && (
                      <td className={`${TD} w-px py-0 text-right`} onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end gap-1">{rowActions(row)}</div>
                      </td>
                    )}
                  </tr>
                );
              })}
          </tbody>

          {showRows && footer && (
            <tfoot>
              <tr className="h-10">
                {selectable && <td className={TF} />}
                {columns.map((col, i) => (
                  <td
                    key={col.key}
                    className={[
                      TF,
                      alignOf(col) === 'right' ? 'text-right tabular-nums' : 'text-left',
                      stickyFirstColumn && i === 0 ? `sticky ${selectable ? 'left-10' : 'left-0'} bg-surface` : '',
                    ].join(' ')}
                  >
                    {footer[col.key]}
                  </td>
                ))}
                {rowActions && <td className={TF} />}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}

const TH =
  'sticky top-0 z-10 h-9 border-b border-border bg-subtle px-3 text-xs font-medium whitespace-nowrap text-text-secondary';
const TD = 'border-b border-border px-3';
const TF = 'border-t border-border-strong px-3 font-semibold text-text';

const alignOf = (col) => col.align ?? (col.numeric ? 'right' : 'left');
const stickyBg = (selected) => (selected ? 'bg-brand-soft' : 'bg-surface group-hover:bg-subtle');

function Cell({ col, row, sticky, stickyLeft, selected }) {
  const content = col.render ? col.render(row) : row[col.key];
  const right = alignOf(col) === 'right';
  const truncate = col.truncate ?? (!right && typeof content === 'string');
  return (
    <td
      className={[
        TD,
        right ? 'text-right tabular-nums whitespace-nowrap' : 'text-left',
        col.numeric ? 'tabular-nums' : '',
        col.width ?? '',
        sticky ? `sticky ${stickyLeft} z-10 ${stickyBg(selected)}` : '',
        'text-text',
      ].join(' ')}
    >
      {truncate ? (
        <span className="block max-w-72 truncate" title={typeof content === 'string' ? content : undefined}>
          {content}
        </span>
      ) : (
        content
      )}
    </td>
  );
}

function SortButton({ col, sort, onSortChange }) {
  const active = sort?.key === col.key;
  const Icon = !active ? ChevronsUpDown : sort.direction === 'asc' ? ArrowUp : ArrowDown;
  const next = active && sort.direction === 'asc' ? { key: col.key, direction: 'desc' } : { key: col.key, direction: 'asc' };
  return (
    <button
      type="button"
      onClick={() => onSortChange(next)}
      className={`inline-flex cursor-pointer items-center gap-1 rounded-sm hover:text-text ${alignOf(col) === 'right' ? 'flex-row-reverse' : ''} ${active ? 'text-text' : ''}`}
    >
      {col.header}
      <Icon size={14} strokeWidth={1.75} aria-hidden="true" className={active ? '' : 'text-text-tertiary'} />
    </button>
  );
}

function TableState({ error, onRetry, empty }) {
  if (error) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Không tải được dữ liệu"
        description={error}
        action={onRetry && <Button variant="secondary" onClick={onRetry}>Thử lại</Button>}
      />
    );
  }
  return (
    <EmptyState
      icon={empty?.icon}
      title={empty?.title ?? 'Chưa có dữ liệu'}
      description={empty?.description}
      action={empty?.action}
    />
  );
}

export function Checkbox({ checked, indeterminate = false, onChange, label, disabled }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <label className="-m-3 flex size-11 cursor-pointer items-center justify-center md:m-0 md:size-auto md:justify-start">
      <input
        ref={ref}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        aria-label={label}
        className="size-4 cursor-pointer rounded-sm border-border-input accent-brand disabled:cursor-not-allowed"
      />
    </label>
  );
}
