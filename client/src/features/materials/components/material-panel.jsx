
import { ClipboardList, Eye } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import Pagination from '../../../components/ui/Pagination';
import Select from '../../../components/ui/Select';
import Table from '../../../components/ui/Table';
import { MATERIAL_REQUEST_STATUS } from '../../../lib/constants';
import { formatDateVN, formatMoney, formatNumber } from '../../../lib/format';
import useSearchParamState from '../../../lib/use-search-param-state';
import { useMaterialItems, useMaterials } from '../hooks/use-materials';
import MaterialDrawer, { MaterialStatus } from './material-drawer';
import MaterialForm from './material-form';

const statusOptions = [
  { value: 'ALL', label: 'Tất cả trạng thái' },
  ...Object.entries(MATERIAL_REQUEST_STATUS).map(([value, { label }]) => ({ value, label })),
];

export default function MaterialPanel({ projectId }) {
  const [selected, setSelected] = useSearchParamState('material');
  const [pageValue, setPage] = useSearchParamState('materialPage', '1');
  const [params, setParams] = useSearchParams();
  const filter = params.get('materialStatus');
  const status = Object.hasOwn(MATERIAL_REQUEST_STATUS, filter) ? filter : 'ALL';
  const page = Math.max(1, Number(pageValue) || 1);
  const query = useMaterials(projectId, { page, limit: 20, status: status === 'ALL' ? undefined : status });
  const canRequest = query.data?.permissions.canRequest && query.data?.signed;
  const showFinance = query.data?.permissions.canViewFinance;
  const open = (record) => setSelected(String(record.id));
  const newButton = canRequest && <Button onClick={() => setSelected('new')}>Đề xuất vật tư</Button>;
  const columns = [
    { key: 'name', header: 'Tên vật tư' },
    { key: 'item', header: 'Hạng mục', render: ({ item }) => item?.name },
    { key: 'quantity', header: 'Số lượng', numeric: true, render: (row) => formatNumber(row.quantity) + ' ' + row.unit },
    { key: 'neededOn', header: 'Ngày cần', render: ({ neededOn }) => formatDateVN(neededOn) },
    { key: 'status', header: 'Trạng thái', render: ({ status: value }) => <MaterialStatus status={value} /> },
    ...(showFinance ? [{ key: 'amount', header: 'Chi phí đã duyệt', numeric: true,
      render: ({ amount }) => amount == null ? '—' : formatMoney(amount) }] : []),
  ];

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-lg font-semibold">Đề xuất vật tư</h2>
        <div className="flex flex-wrap items-end gap-2">
          <Select label="Trạng thái" options={statusOptions} value={status} onChange={(event) => setParams((previous) => {
            const next = new URLSearchParams(previous);
            next.set('materialStatus', event.target.value);
            next.delete('materialPage');
            return next;
          })} />
          {query.data?.total > 0 && newButton}
        </div>
      </div>
      <Table caption="Đề xuất vật tư" columns={columns} data={query.data?.requests} loading={query.isPending}
        error={query.isError ? 'Chưa tải được đề xuất vật tư' : null} onRetry={() => query.refetch()}
        empty={{ icon: ClipboardList, title: 'Chưa có đề xuất vật tư', action: newButton,
          description: query.data?.signed === false ? 'Cần ký hợp đồng để đề xuất theo hạng mục.' : undefined }}
        rowActions={(row) => <Button variant="ghost" icon={Eye} aria-label={'Xem đề xuất ' + row.name} onClick={() => open(row)} />}
        mobileItem={(row) => (
          <button type="button" className="block min-h-11 w-full text-left" onClick={() => open(row)}>
            <span className="flex flex-wrap items-center justify-between gap-2">
              <span className="wrap-break-word font-medium">{row.name}</span>
              <MaterialStatus status={row.status} />
            </span>
            <span className="block text-sm text-text-secondary">{formatNumber(row.quantity)} {row.unit} · {formatDateVN(row.neededOn)}</span>
          </button>
        )} />
      <Pagination page={page} totalPages={query.data?.totalPages} total={query.data?.total} onChange={(next) => setPage(String(next))} />
      {showFinance && <MaterialItemCosts projectId={projectId} />}
      {selected === 'new' && canRequest && <MaterialForm projectId={projectId} onClose={() => setSelected(null)} onSaved={open} />}
      {selected && selected !== 'new' && <MaterialDrawer key={selected} projectId={projectId} id={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}

function MaterialItemCosts({ projectId }) {
  const [value, setPage] = useSearchParamState('materialCostPage', '1');
  const page = Math.max(1, Number(value) || 1);
  const query = useMaterialItems(projectId, { page, limit: 20 });
  const columns = [
    { key: 'name', header: 'Hạng mục' },
    { key: 'amount', header: 'Giá trị dự toán', numeric: true, render: ({ amount }) => formatMoney(amount) },
    { key: 'actualCost', header: 'Chi phí vật tư đã duyệt', numeric: true, render: ({ actualCost }) => formatMoney(actualCost) },
  ];
  return (
    <section className="space-y-3">
      <h3 className="text-lg font-semibold">Chi phí vật tư theo hạng mục</h3>
      <Table caption="Chi phí vật tư theo hạng mục" columns={columns} data={query.data?.items} loading={query.isPending}
        error={query.isError ? 'Chưa tải được chi phí vật tư' : null} onRetry={() => query.refetch()}
        empty={{ title: 'Chưa có hạng mục thi công' }}
        mobileItem={(row) => (
          <>
            <p className="font-medium">{row.name}</p>
            <p className="text-sm text-text-secondary tabular-nums">Dự toán {formatMoney(row.amount)}</p>
            <p className="text-sm tabular-nums">Vật tư đã duyệt {formatMoney(row.actualCost)}</p>
          </>
        )} />
      <Pagination page={page} totalPages={query.data?.totalPages} total={query.data?.total} onChange={(next) => setPage(String(next))} />
    </section>
  );
}
