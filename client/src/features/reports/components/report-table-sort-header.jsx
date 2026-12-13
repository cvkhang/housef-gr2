import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'

const getAlignmentClass = (align) => {
  if (align === 'right') return 'justify-end text-right'
  if (align === 'center') return 'justify-center text-center'
  return ''
}

function SortIcon({ direction, isActive }) {
  const className = isActive ? 'opacity-100' : 'opacity-40'
  if (!isActive) return <ArrowUpDown size={12} className={className} />
  if (direction === 'asc') return <ArrowUp size={12} className={className} />
  return <ArrowDown size={12} className={className} />
}

export default function ReportTableSortHeader({
  align = 'left',
  children,
  currentKey,
  direction,
  onSort,
  sortKey,
}) {
  const isActive = currentKey === sortKey
  const alignmentClass = getAlignmentClass(align)

  return (
    <th className={`py-4 px-6 text-xs font-semibold text-text border-b border-border ${alignmentClass}`}>
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={`inline-flex items-center gap-2 ${alignmentClass} transition-colors ${
 isActive ? 'text-brand-text' : 'text-text hover:text-brand-text'
 }`}
      >
        <span>{children}</span>
        <SortIcon direction={direction} isActive={isActive} />
      </button>
    </th>
  )
}
