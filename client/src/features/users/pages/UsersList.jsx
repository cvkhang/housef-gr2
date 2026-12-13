import { useState } from 'react';
import { Lock, Search, Trash2, Unlock, UserPlus, Users } from 'lucide-react';
import Avatar from '../../../components/ui/Avatar';
import BranchBadge from '../../../components/ui/BranchBadge';
import Button from '../../../components/ui/Button';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import Input from '../../../components/ui/Input';
import PageHeader from '../../../components/ui/PageHeader';
import Pagination from '../../../components/ui/Pagination';
import Select from '../../../components/ui/Select';
import StatusBadge from '../../../components/ui/StatusBadge';
import Table from '../../../components/ui/Table';
import { BRANCH_LABELS, DEPARTMENT_LABELS, USER_ROLE_LABELS } from '../../../lib/constants';
import useSearchParamState from '../../../lib/use-search-param-state';
import UserForm from '../components/UserForm';
import { useDeleteUser, useUpdateUser, useUsers } from '../hooks/useUsers';

const PAGE_SIZE = 20;

const USER_STATUS_LABELS = { ACTIVE: 'Đang hoạt động', LOCKED: 'Đã khóa' };
const USER_STATUS_TONES = { ACTIVE: 'success', LOCKED: 'neutral' };

const toOptions = (labels) => Object.entries(labels).map(([value, label]) => ({ value, label }));

// Sắp xếp trong trang hiện tại (API chưa hỗ trợ sắp xếp).
const SORT_ACCESSORS = {
  name: (row) => row.fullName ?? '',
  role: (row) => USER_ROLE_LABELS[row.role] ?? '',
  branch: (row) => BRANCH_LABELS[row.branch] ?? '',
  department: (row) => DEPARTMENT_LABELS[row.department] ?? '',
  status: (row) => USER_STATUS_LABELS[row.status] ?? '',
};

const sortRows = (rows, sort) => {
  const accessor = SORT_ACCESSORS[sort.key] ?? SORT_ACCESSORS.name;
  const modifier = sort.direction === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => accessor(a).localeCompare(accessor(b), 'vi') * modifier);
};

export default function UsersList() {
  const [form, setForm] = useState({ open: false, user: null });
  const [deleting, setDeleting] = useState(null);
  const [pageParam, setPage] = useSearchParamState('page', '1');
  const [search, setSearch] = useSearchParamState('search', '');
  const [role, setRole] = useSearchParamState('role', '');
  const [branch, setBranch] = useSearchParamState('branch', '');
  const [status, setStatus] = useSearchParamState('status', '');
  const [sortParam, setSortParam] = useSearchParamState('sort', 'name');
  const page = Number(pageParam) || 1;
  const sort = sortParam.startsWith('-')
    ? { key: sortParam.slice(1), direction: 'desc' }
    : { key: sortParam, direction: 'asc' };

  const query = useUsers({ page, limit: PAGE_SIZE, search, role, branch, status });
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();

  const users = sortRows(query.data?.users ?? [], sort);
  const filtered = Boolean(search || role || branch || status);

  const changeFilter = (setter) => (e) => {
    setter(e.target.value);
    setPage(null);
  };

  const submitSearch = (e) => {
    e.preventDefault();
    setSearch(new FormData(e.currentTarget).get('search').trim());
    setPage(null);
  };

  const toggleLock = (user) => {
    updateUser.mutate({ id: user.id, data: { status: user.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE' } });
  };

  const openCreate = () => setForm({ open: true, user: null });

  const columns = [
    {
      key: 'name',
      header: 'Người dùng',
      sortable: true,
      render: (u) => (
        <div className="flex min-w-0 items-center gap-3 py-2">
          <Avatar name={u.fullName} src={u.avatarUrl} />
          <div className="min-w-0">
            <p className="truncate font-medium text-text">{u.fullName}</p>
            <p className="truncate text-xs text-text-secondary">
              {u.email}
              {u.position && ` · ${u.position}`}
            </p>
          </div>
        </div>
      ),
    },
    { key: 'role', header: 'Vai trò', width: 'w-44', sortable: true, render: (u) => USER_ROLE_LABELS[u.role] ?? u.role },
    { key: 'branch', header: 'Chi nhánh', width: 'w-32', sortable: true, render: (u) => (u.branch ? <BranchBadge branch={u.branch} /> : '—') },
    { key: 'department', header: 'Phòng ban', width: 'w-32', sortable: true, render: (u) => DEPARTMENT_LABELS[u.department] ?? '—' },
    {
      key: 'status',
      header: 'Trạng thái',
      width: 'w-40',
      sortable: true,
      render: (u) => <StatusBadge tone={USER_STATUS_TONES[u.status]}>{USER_STATUS_LABELS[u.status] ?? u.status}</StatusBadge>,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Người dùng"
        description="Tài khoản đăng nhập của nhân viên và vai trò trong hệ thống."
        actions={<Button icon={UserPlus} onClick={openCreate}>Tạo tài khoản</Button>}
      />

      <div className="mb-4 grid grid-cols-2 gap-3 md:flex md:items-end">
        <form key={search} role="search" onSubmit={submitSearch} className="col-span-2 md:w-80">
          <Input
            name="search"
            type="search"
            label="Tìm người dùng"
            icon={Search}
            defaultValue={search}
            placeholder="Tên, email hoặc chức vụ…"
          />
        </form>
        <Select
          label="Vai trò"
          className="md:w-44"
          value={role}
          onChange={changeFilter(setRole)}
          options={[{ value: '', label: 'Tất cả vai trò' }, ...toOptions(USER_ROLE_LABELS)]}
        />
        <Select
          label="Chi nhánh"
          className="md:w-44"
          value={branch}
          onChange={changeFilter(setBranch)}
          options={[{ value: '', label: 'Tất cả chi nhánh' }, ...toOptions(BRANCH_LABELS)]}
        />
        <Select
          label="Trạng thái"
          className="col-span-2 md:col-span-1 md:w-44"
          value={status}
          onChange={changeFilter(setStatus)}
          options={[{ value: '', label: 'Tất cả trạng thái' }, ...toOptions(USER_STATUS_LABELS)]}
        />
      </div>

      <Table
        caption="Danh sách người dùng"
        columns={columns}
        data={users}
        loading={query.isLoading}
        error={query.isError ? 'Không tải được danh sách người dùng. Kiểm tra kết nối rồi thử lại.' : null}
        onRetry={query.refetch}
        sort={sort}
        onSortChange={(next) => setSortParam(next.direction === 'desc' ? `-${next.key}` : next.key)}
        onRowClick={(u) => setForm({ open: true, user: u })}
        rowActions={(u) => (
          <>
            <Button
              variant="ghost"
              size="sm"
              icon={u.status === 'ACTIVE' ? Lock : Unlock}
              aria-label={u.status === 'ACTIVE' ? `Khóa tài khoản ${u.fullName}` : `Mở khóa tài khoản ${u.fullName}`}
              title={u.status === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa'}
              onClick={() => toggleLock(u)}
            />
            <Button
              variant="ghost"
              size="sm"
              icon={Trash2}
              aria-label={`Xóa tài khoản ${u.fullName}`}
              title="Xóa tài khoản"
              onClick={() => setDeleting(u)}
            />
          </>
        )}
        empty={
          filtered
            ? { icon: Users, title: 'Không có người dùng khớp bộ lọc', description: 'Thử bỏ bớt điều kiện lọc hoặc đổi từ khoá tìm kiếm.' }
            : {
                icon: Users,
                title: 'Chưa có tài khoản nào',
                description: 'Tạo tài khoản để nhân viên đăng nhập và được phân công vào dự án.',
                action: <Button icon={UserPlus} onClick={openCreate}>Tạo tài khoản</Button>,
              }
        }
        mobileItem={(u) => (
          <div className="flex items-center gap-3">
            <Avatar name={u.fullName} src={u.avatarUrl} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-text">{u.fullName}</p>
              <p className="truncate text-sm text-text-secondary">{USER_ROLE_LABELS[u.role] ?? u.role}</p>
            </div>
            <StatusBadge tone={USER_STATUS_TONES[u.status]}>{USER_STATUS_LABELS[u.status]}</StatusBadge>
          </div>
        )}
      />

      <Pagination page={page} totalPages={query.data?.totalPages} total={query.data?.total} onChange={(p) => setPage(String(p))} />

      <UserForm
        isOpen={form.open}
        user={form.user}
        onClose={() => setForm({ open: false, user: null })}
        onDelete={(u) => setDeleting(u)}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() =>
          deleteUser.mutate(deleting.id, {
            onSuccess: () => {
              setDeleting(null);
              setForm({ open: false, user: null });
            },
          })
        }
        loading={deleteUser.isPending}
        tone="danger"
        title={`Xóa tài khoản "${deleting?.fullName ?? ''}"?`}
        description="Người này sẽ không đăng nhập được nữa và bị gỡ khỏi danh sách. Muốn tạm ngừng thì khóa tài khoản thay vì xóa."
        confirmLabel="Xóa tài khoản"
      />
    </div>
  );
}
