import { useState } from 'react';
import { Search, ChevronDown, ChevronLeft, ChevronRight, UserPlus, Pencil, Trash2, Lock, Unlock, ShieldCheck } from 'lucide-react';
import { useUsers, useUpdateUser, useDeleteUser } from '../hooks/useUsers';
import UserForm from '../components/UserForm';
import BranchBadge from '../../../components/ui/BranchBadge';
import Badge from '../../../components/ui/Badge';
import Card from '../../../components/ui/Card';
import ReportTableSortHeader from '../../reports/components/report-table-sort-header';
import { BRANCH_LABELS } from '../../../lib/constants';

const ROLE_LABELS = { ADMIN: 'Admin', MANAGER: 'Quản lý', STAFF: 'Nhân viên', BOD: 'Ban GĐ' };
const ROLE_COLORS = {
  ADMIN: 'bg-surface-container-highest text-on-surface border border-outline-variant/30',
  MANAGER: 'bg-surface-container-high text-on-surface-variant border border-outline-variant/20',
  BOD: 'bg-primary/10 text-primary border border-primary/20',
  STAFF: 'bg-surface-container text-on-surface-variant border border-outline-variant/10',
};
const DEPT_LABELS = { DESIGN: 'Thiết kế', TECHNICAL: 'Kỹ thuật', CONSTRUCTION: 'Thi công' };

const tableHeaderCellClass = 'py-4 px-6 text-[0.625rem] font-black text-on-surface uppercase tracking-widest border-b border-outline-variant/10';
const tableCellClass = 'py-5 px-6';

const SORT_ACCESSORS = {
  branch: row => BRANCH_LABELS[row.branch] || row.branch || '',
  department: row => DEPT_LABELS[row.department] || row.department || '',
  name: row => `${row.fullName || ''} ${row.email || ''}`,
  role: row => ROLE_LABELS[row.role] || row.role || '',
  status: row => row.status === 'ACTIVE' ? 'Hoạt động' : 'Đã khóa',
};

const sortRows = ({ direction, rows, sortKey }) => {
  const accessor = SORT_ACCESSORS[sortKey] || SORT_ACCESSORS.name;
  const modifier = direction === 'asc' ? 1 : -1;

  return rows
    .map((row, index) => ({ row, index }))
    .sort((a, b) => {
      const aValue = accessor(a.row);
      const bValue = accessor(b.row);
      const result = typeof aValue === 'string'
        ? aValue.localeCompare(bValue, 'vi')
        : aValue - bValue;

      return result === 0 ? a.index - b.index : result * modifier;
    })
    .map(({ row }) => row);
};

export default function UsersList() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [branchFilter, setBranchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortState, setSortState] = useState({ key: 'name', direction: 'asc' });

  const { data, isLoading } = useUsers({ page, limit: 12, search, role: roleFilter, branch: branchFilter, status: statusFilter });
  const { mutate: updateUser } = useUpdateUser();
  const { mutate: deleteUser } = useDeleteUser();

  const users = data?.users || [];
  const sortedUsers = sortRows({
    direction: sortState.direction,
    rows: users,
    sortKey: sortState.key,
  });
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const handleToggleLock = (user) => {
    const newStatus = user.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE';
    updateUser({ id: user.id, data: { status: newStatus } });
  };

  const handleDelete = (user) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa tài khoản "${user.fullName}"? Tài khoản sẽ bị khóa và xóa.`)) {
      deleteUser(user.id);
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setIsFormOpen(true);
  };

  const handleCreate = () => {
    setEditingUser(null);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingUser(null);
  };

  const handleSort = (key) => {
    setSortState(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc',
    }));
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-4xl font-extrabold tracking-tighter text-on-surface mb-2">Quản lý Nhân sự</h2>
          <p className="text-on-surface-variant font-medium">
            Tổng số <span className="text-primary font-bold">{total}</span> tài khoản trong hệ thống.
          </p>
        </div>
        <button onClick={handleCreate}
          className="flex items-center gap-2 bg-primary text-on-primary px-6 py-3 text-[0.6875rem] font-bold uppercase tracking-widest hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer">
          <UserPlus size={16} />
          Tạo tài khoản
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Search */}
        <form onSubmit={handleSearch} className="flex items-center flex-1 min-w-[240px] bg-surface-container-high border border-transparent hover:border-outline-variant/20 focus-within:border-primary/50 transition-colors">
          <Search size={16} className="ml-4 text-on-surface-variant shrink-0" />
          <input
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            placeholder="Tìm tên, email, chức vụ..."
            className="flex-1 bg-transparent px-3 py-3 text-sm text-on-surface outline-none placeholder:text-on-surface-variant/50"
          />
          <button type="submit" className="px-4 py-3 text-[10px] font-bold text-primary uppercase tracking-wider hover:bg-primary/10 transition-colors">
            Tìm
          </button>
        </form>

        {/* Role filter */}
        <div className="relative">
          <select value={roleFilter} onChange={e => { setRoleFilter(e.target.value); setPage(1); }}
            className="appearance-none bg-surface-container-high text-on-surface text-xs font-bold uppercase tracking-widest pl-4 pr-10 py-3 border border-transparent hover:border-outline-variant/20 focus:ring-0 cursor-pointer outline-none transition-colors">
            <option value="">Tất cả vai trò</option>
            {Object.entries(ROLE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant" />
        </div>

        {/* Branch filter */}
        <div className="relative">
          <select value={branchFilter} onChange={e => { setBranchFilter(e.target.value); setPage(1); }}
            className="appearance-none bg-surface-container-high text-on-surface text-xs font-bold uppercase tracking-widest pl-4 pr-10 py-3 border border-transparent hover:border-outline-variant/20 focus:ring-0 cursor-pointer outline-none transition-colors">
            <option value="">Tất cả chi nhánh</option>
            {Object.entries(BRANCH_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant" />
        </div>

        {/* Status filter */}
        <div className="relative">
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
            className="appearance-none bg-surface-container-high text-on-surface text-xs font-bold uppercase tracking-widest pl-4 pr-10 py-3 border border-transparent hover:border-outline-variant/20 focus:ring-0 cursor-pointer outline-none transition-colors">
            <option value="">Tất cả trạng thái</option>
            <option value="ACTIVE">Đang hoạt động</option>
            <option value="LOCKED">Đã khóa</option>
          </select>
          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant" />
        </div>
      </div>

      {/* Table */}
      <Card className="p-0 overflow-hidden bg-surface-container-low">
        {isLoading ? (
          <div className="p-12 space-y-4">
            {Array(5).fill(0).map((_, i) => (
              <div key={i} className="h-16 bg-surface-container-high animate-pulse" />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="p-20 text-center flex flex-col items-center space-y-4">
            <ShieldCheck size={40} className="text-on-surface-variant opacity-30" />
            <p className="text-on-surface font-bold">Không tìm thấy người dùng nào.</p>
            <p className="text-sm text-on-surface-variant">Thử thay đổi bộ lọc hoặc tạo tài khoản mới.</p>
          </div>
        ) : (
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full min-w-[860px] text-left border-collapse">
              <thead>
                <tr className="bg-surface">
                  <ReportTableSortHeader currentKey={sortState.key} direction={sortState.direction} onSort={handleSort} sortKey="name">
                    Nhân sự
                  </ReportTableSortHeader>
                  <ReportTableSortHeader currentKey={sortState.key} direction={sortState.direction} onSort={handleSort} sortKey="role">
                    Vai trò
                  </ReportTableSortHeader>
                  <ReportTableSortHeader currentKey={sortState.key} direction={sortState.direction} onSort={handleSort} sortKey="branch">
                    Chi nhánh
                  </ReportTableSortHeader>
                  <ReportTableSortHeader currentKey={sortState.key} direction={sortState.direction} onSort={handleSort} sortKey="department">
                    Phòng ban
                  </ReportTableSortHeader>
                  <ReportTableSortHeader align="center" currentKey={sortState.key} direction={sortState.direction} onSort={handleSort} sortKey="status">
                    Trạng thái
                  </ReportTableSortHeader>
                  <th className={`${tableHeaderCellClass} text-right`}>Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/5">
                {sortedUsers.map(user => (
                  <tr key={user.id} className="group hover:bg-surface-container/50 transition-colors">
                    {/* Avatar + Name */}
                    <td className={tableCellClass}>
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-surface-container-high overflow-hidden shrink-0 grayscale">
                          <img
                            alt={user.fullName}
                            src={user.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullName || 'U')}&background=c89f59&color=000`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-on-surface text-sm truncate group-hover:text-primary transition-colors">{user.fullName}</p>
                          <p className="text-[10px] text-on-surface-variant uppercase tracking-widest truncate mt-1">{user.email}</p>
                          {user.position && <p className="text-[10px] text-on-surface-variant/60 uppercase tracking-widest mt-1">{user.position}</p>}
                        </div>
                      </div>
                    </td>
                    {/* Role */}
                    <td className={tableCellClass}>
                      <span className={`inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold uppercase tracking-widest ${ROLE_COLORS[user.role] || 'bg-surface-container-highest text-on-surface-variant'}`}>
                        {ROLE_LABELS[user.role] || user.role}
                      </span>
                    </td>
                    {/* Branch */}
                    <td className={tableCellClass}>
                      <BranchBadge branch={user.branch} />
                    </td>
                    {/* Department */}
                    <td className={tableCellClass}>
                      <Badge className="bg-surface-container-highest border-none text-on-surface-variant">
                        {DEPT_LABELS[user.department] || '—'}
                      </Badge>
                    </td>
                    {/* Status */}
                    <td className={`${tableCellClass} text-center`}>
                      <span className={`inline-flex items-center gap-1.5 px-2 py-1 text-[10px] font-bold uppercase tracking-widest border ${
                        user.status === 'ACTIVE'
                          ? 'bg-primary/10 text-primary border-primary/20'
                          : 'bg-surface-container-lowest text-on-surface-variant/50 border-outline-variant/10'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'ACTIVE' ? 'bg-primary/70' : 'bg-on-surface-variant/30'}`} />
                        {user.status === 'ACTIVE' ? 'Hoạt động' : 'Đã khóa'}
                      </span>
                    </td>
                    {/* Actions */}
                    <td className={tableCellClass}>
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleEdit(user)}
                          className="p-2 text-on-surface-variant hover:text-primary hover:bg-primary/10 transition-colors rounded" title="Chỉnh sửa">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => handleToggleLock(user)}
                          className={`p-2 transition-colors rounded ${user.status === 'ACTIVE' ? 'text-on-surface-variant hover:text-warning hover:bg-warning/10' : 'text-warning hover:text-on-surface-variant hover:bg-surface-container'}`}
                          title={user.status === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa'}>
                          {user.status === 'ACTIVE' ? <Lock size={15} /> : <Unlock size={15} />}
                        </button>
                        <button onClick={() => handleDelete(user)}
                          className="p-2 text-on-surface-variant hover:text-error hover:bg-error/10 transition-colors rounded" title="Xóa">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Pagination */}
      {!isLoading && users.length > 0 && (
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
            Hiển thị {users.length}/{total} người dùng
          </p>
          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="w-10 h-10 border border-outline-variant/10 flex items-center justify-center text-on-surface-variant hover:border-primary hover:text-primary transition-all disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed">
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)}
                  className={`w-10 h-10 border flex items-center justify-center text-xs font-bold transition-all cursor-pointer ${
                    p === page ? 'bg-primary/10 text-primary border-primary/20' : 'border-outline-variant/10 text-on-surface-variant hover:border-primary hover:text-primary'
                  }`}>
                  {p}
                </button>
              ))}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="w-10 h-10 border border-outline-variant/10 flex items-center justify-center text-on-surface-variant hover:border-primary hover:text-primary transition-all disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed">
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      )}

      <UserForm isOpen={isFormOpen} onClose={handleCloseForm} user={editingUser} />
    </div>
  );
}
