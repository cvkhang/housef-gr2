import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { FolderOpen, Plus, Search } from 'lucide-react';
import BranchBadge from '../../../components/ui/BranchBadge';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import PageHeader from '../../../components/ui/PageHeader';
import Pagination from '../../../components/ui/Pagination';
import Select from '../../../components/ui/Select';
import StatusBadge from '../../../components/ui/StatusBadge';
import Table from '../../../components/ui/Table';
import { BRANCH_LABELS, PROJECT_ROLE_LABELS, PROJECT_STATUS_LABELS, PROJECT_STATUS_TONES } from '../../../lib/constants';
import { formatDateVN } from '../../../lib/format';
import useSearchParamState from '../../../lib/use-search-param-state';
import useAuthStore from '../../../stores/useAuthStore';
import { fetchProjects } from '../api/projectApi';
import ProjectForm from '../components/ProjectForm';

const PAGE_SIZE = 20;

const getPrimaryLead = (project) => {
  const leads = (project.members ?? []).filter((m) => m.roleInProject === 'LEAD' || m.roleInProject === 'DEPUTY');
  const lead = leads.find((m) => m.roleInProject === 'LEAD') ?? leads[0];
  return lead ? { ...lead.user, roleInProject: lead.roleInProject } : null;
};

const timestamp = (value) => (value ? new Date(value).getTime() || 0 : 0);

// Sắp xếp trong trang hiện tại (API chưa hỗ trợ sắp xếp).
const SORT_ACCESSORS = {
  name: (row) => row.name ?? '',
  manager: (row) => getPrimaryLead(row)?.fullName ?? '',
  time: (row) => timestamp(row.startDate || row.endDate),
  status: (row) => PROJECT_STATUS_LABELS[row.status] ?? '',
};

const sortRows = (rows, sort) => {
  const accessor = SORT_ACCESSORS[sort.key] ?? SORT_ACCESSORS.name;
  const modifier = sort.direction === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    const x = accessor(a);
    const y = accessor(b);
    return (typeof x === 'string' ? x.localeCompare(y, 'vi') : x - y) * modifier;
  });
};

const dateRange = (p) =>
  p.startDate || p.endDate ? `${formatDateVN(p.startDate) || '…'} – ${formatDateVN(p.endDate) || '…'}` : 'Chưa có lịch';

export default function ProjectsList() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const canCreate = ['ADMIN', 'MANAGER'].includes(user?.role);
  // MANAGER/BOD mặc định xem chi nhánh của mình; "Tất cả chi nhánh" gửi ALL để bỏ lọc.
  const defaultBranch = ['MANAGER', 'BOD'].includes(user?.role) && user?.branch ? user.branch : 'ALL';

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [pageParam, setPage] = useSearchParamState('page', '1');
  const [status, setStatus] = useSearchParamState('status', '');
  const [branch, setBranch] = useSearchParamState('branch', defaultBranch);
  const [search, setSearch] = useSearchParamState('search', '');
  const [sortParam, setSortParam] = useSearchParamState('sort', 'name');
  const page = Number(pageParam) || 1;
  const sort = sortParam.startsWith('-')
    ? { key: sortParam.slice(1), direction: 'desc' }
    : { key: sortParam, direction: 'asc' };

  const query = useQuery({
    queryKey: ['projects', { page, status, branch, search }],
    queryFn: () => fetchProjects({ page, limit: PAGE_SIZE, status, branch, ...(search ? { search } : {}) }),
    placeholderData: keepPreviousData,
  });

  const projects = sortRows(query.data?.projects ?? [], sort);
  const filtered = Boolean(status || search || branch !== 'ALL');

  const changeFilter = (setter) => (e) => {
    setter(e.target.value);
    setPage(null);
  };

  const submitSearch = (e) => {
    e.preventDefault();
    setSearch(new FormData(e.currentTarget).get('search').trim());
    setPage(null);
  };

  const columns = [
    {
      key: 'name',
      header: 'Dự án',
      sortable: true,
      render: (p) => (
        <div className="min-w-0 py-2">
          <Link to={`/projects/${p.id}`} onClick={(e) => e.stopPropagation()} className="block truncate font-medium text-text hover:underline">
            {p.name}
          </Link>
          {p.customer && <p className="max-w-md truncate text-xs text-text-secondary">Khách: {p.customer.name}</p>}
        </div>
      ),
    },
    { key: 'branch', header: 'Chi nhánh', width: 'w-32', render: (p) => <BranchBadge branch={p.branch} /> },
    {
      key: 'manager',
      header: 'Phụ trách',
      width: 'w-52',
      sortable: true,
      render: (p) => {
        const lead = getPrimaryLead(p);
        return lead ? (
          <span title={PROJECT_ROLE_LABELS[lead.roleInProject]}>{lead.fullName}</span>
        ) : (
          <span className="text-text-secondary">Chưa phân công</span>
        );
      },
    },
    { key: 'time', header: 'Thời gian', width: 'w-56', sortable: true, render: (p) => <span className="whitespace-nowrap tabular-nums">{dateRange(p)}</span> },
    {
      key: 'status',
      header: 'Trạng thái',
      width: 'w-36',
      sortable: true,
      render: (p) => <StatusBadge tone={PROJECT_STATUS_TONES[p.status]}>{PROJECT_STATUS_LABELS[p.status] ?? p.status}</StatusBadge>,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Dự án"
        description="Các dự án thiết kế, thi công đang quản lý."
        actions={canCreate && <Button icon={Plus} onClick={() => setIsFormOpen(true)}>Tạo dự án</Button>}
      />

      <div className="mb-4 grid grid-cols-2 gap-3 md:flex md:items-end">
        <form key={search} role="search" onSubmit={submitSearch} className="col-span-2 md:w-80">
          <Input
            name="search"
            type="search"
            label="Tìm theo tên"
            icon={Search}
            defaultValue={search}
            placeholder="Ví dụ: Vinhomes…"
          />
        </form>
        <Select
          label="Chi nhánh"
          className="md:w-48"
          value={branch}
          onChange={changeFilter(setBranch)}
          options={[{ value: 'ALL', label: 'Tất cả chi nhánh' }, ...Object.entries(BRANCH_LABELS).map(([value, label]) => ({ value, label }))]}
        />
        <Select
          label="Trạng thái"
          className="md:w-48"
          value={status}
          onChange={changeFilter(setStatus)}
          options={[{ value: '', label: 'Tất cả trạng thái' }, ...Object.entries(PROJECT_STATUS_LABELS).map(([value, label]) => ({ value, label }))]}
        />
      </div>

      <Table
        caption="Danh sách dự án"
        columns={columns}
        data={projects}
        loading={query.isLoading}
        error={query.isError ? 'Không tải được danh sách dự án. Kiểm tra kết nối rồi thử lại.' : null}
        onRetry={query.refetch}
        sort={sort}
        onSortChange={(next) => setSortParam(next.direction === 'desc' ? `-${next.key}` : next.key)}
        onRowClick={(p) => navigate(`/projects/${p.id}`)}
        empty={
          filtered
            ? { icon: FolderOpen, title: 'Không có dự án khớp bộ lọc', description: 'Thử bỏ bớt điều kiện lọc hoặc đổi từ khoá tìm kiếm.' }
            : {
                icon: FolderOpen,
                title: 'Chưa có dự án',
                description: 'Tạo dự án đầu tiên để bắt đầu phân công và theo dõi tiến độ.',
                action: canCreate && <Button icon={Plus} onClick={() => setIsFormOpen(true)}>Tạo dự án</Button>,
              }
        }
        mobileItem={(p) => (
          <div className="flex flex-col gap-1">
            <div className="flex items-start justify-between gap-3">
              <span className="font-medium text-text">{p.name}</span>
              <StatusBadge tone={PROJECT_STATUS_TONES[p.status]}>{PROJECT_STATUS_LABELS[p.status]}</StatusBadge>
            </div>
            <span className="text-sm text-text-secondary tabular-nums">{dateRange(p)}</span>
          </div>
        )}
      />

      <Pagination page={page} totalPages={query.data?.totalPages} total={query.data?.total} onChange={(p) => setPage(String(p))} />

      <ProjectForm isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} />
    </div>
  );
}
