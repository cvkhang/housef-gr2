import { FileText, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Input from '../../../components/ui/Input';
import PageHeader from '../../../components/ui/PageHeader';
import Pagination from '../../../components/ui/Pagination';
import Select from '../../../components/ui/Select';
import StatusBadge from '../../../components/ui/StatusBadge';
import Table from '../../../components/ui/Table';
import { CONTRACT_STATUS_LABELS, CONTRACT_STATUS_TONES } from '../../../lib/constants';
import { formatDateVN, formatMoney } from '../../../lib/format';
import useSearchParamState from '../../../lib/use-search-param-state';
import { useContracts } from '../hooks/useContract';

const PAGE_SIZE = 20;

// Hợp đồng nháp chưa có giá trị ký: hiện tổng dự toán đang nhập.
const valueOf = (c) => (c.status === 'SIGNED' ? c.currentValue : c.estimateTotal);
const changeOf = (c) => (c.status === 'SIGNED' ? (BigInt(c.currentValue) - BigInt(c.originalValue)).toString() : null);

function PendingBadge({ count }) {
  if (!count) return null;
  return <StatusBadge tone="warning">{count} phiếu chờ khách</StatusBadge>;
}

export default function ContractsList() {
  const navigate = useNavigate();
  const [pageParam, setPage] = useSearchParamState('page', '1');
  const [search, setSearch] = useSearchParamState('search', '');
  const [status, setStatus] = useSearchParamState('status', '');
  const page = Number(pageParam) || 1;

  const query = useContracts({ page, limit: PAGE_SIZE, search: search || undefined, status: status || undefined });

  const submitSearch = (e) => {
    e.preventDefault();
    setSearch(new FormData(e.currentTarget).get('search').trim());
    setPage(null);
  };

  const openContract = (c) => navigate(`/projects/${c.project.id}?view=contract`);

  const columns = [
    {
      key: 'code',
      header: 'Hợp đồng',
      render: (c) => (
        <div className="min-w-0 py-2">
          <p className="truncate font-medium text-text">{c.code}</p>
          <p className="max-w-md truncate text-xs text-text-secondary">
            {c.project.name}
            {c.project.customer && ` · ${c.project.customer.name}`}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Trạng thái',
      width: 'w-56',
      render: (c) => (
        <div className="flex flex-wrap gap-1">
          <StatusBadge tone={CONTRACT_STATUS_TONES[c.status]}>{CONTRACT_STATUS_LABELS[c.status]}</StatusBadge>
          <PendingBadge count={c.pendingChangeOrders} />
        </div>
      ),
    },
    { key: 'signedDate', header: 'Ngày ký', width: 'w-28', render: (c) => <span className="tabular-nums">{c.signedDate ? formatDateVN(c.signedDate) : '—'}</span> },
    { key: 'change', header: 'Phát sinh đã duyệt', width: 'w-40', numeric: true, render: (c) => (changeOf(c) === null ? '—' : formatMoney(changeOf(c))) },
    { key: 'value', header: 'Giá trị hiện tại', width: 'w-44', numeric: true, render: (c) => formatMoney(valueOf(c)) },
  ];

  return (
    <div>
      <PageHeader title="Hợp đồng" description="Hợp đồng của các dự án bạn được xem tài chính. Bấm vào một dòng để mở tab Hợp đồng của dự án." />

      <div className="mb-4 grid grid-cols-1 gap-3 md:flex md:items-end">
        <form key={search} role="search" onSubmit={submitSearch} className="md:w-80">
          <Input name="search" type="search" label="Tìm hợp đồng" icon={Search} defaultValue={search} placeholder="Số hợp đồng hoặc tên dự án…" />
        </form>
        <Select
          label="Trạng thái"
          className="md:w-48"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value || null);
            setPage(null);
          }}
          options={[{ value: '', label: 'Tất cả trạng thái' }, ...Object.entries(CONTRACT_STATUS_LABELS).map(([value, label]) => ({ value, label }))]}
        />
      </div>

      <Table
        caption="Danh sách hợp đồng"
        columns={columns}
        data={query.data?.contracts ?? []}
        loading={query.isLoading}
        error={query.isError ? 'Không tải được danh sách hợp đồng. Kiểm tra kết nối rồi thử lại.' : null}
        onRetry={query.refetch}
        onRowClick={openContract}
        empty={
          search || status
            ? { icon: FileText, title: 'Không có hợp đồng khớp bộ lọc', description: 'Thử bỏ bớt điều kiện lọc hoặc tìm theo số hợp đồng.' }
            : { icon: FileText, title: 'Chưa có hợp đồng nào', description: 'Lập hợp đồng trong tab Hợp đồng của từng dự án.' }
        }
        mobileItem={(c) => (
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate font-medium text-text">{c.code}</p>
              <p className="truncate text-sm text-text-secondary">{c.project.name}</p>
              <div className="mt-1 flex flex-wrap gap-1">
                <StatusBadge tone={CONTRACT_STATUS_TONES[c.status]}>{CONTRACT_STATUS_LABELS[c.status]}</StatusBadge>
                <PendingBadge count={c.pendingChangeOrders} />
              </div>
            </div>
            <p className="shrink-0 font-medium text-text tabular-nums">{formatMoney(valueOf(c))}</p>
          </div>
        )}
      />

      <Pagination page={page} totalPages={query.data?.totalPages} total={query.data?.total} onChange={(p) => setPage(String(p))} />
    </div>
  );
}
