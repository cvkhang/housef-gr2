import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, MoreHorizontal, ChevronLeft, ChevronRight, FolderOpen, Calendar } from 'lucide-react';
import { fetchProjects } from '../api/projectApi';
import { useNavigate } from 'react-router-dom';
import Skeleton, { SkeletonText } from '../../../components/ui/Skeleton';
import Badge from '../../../components/ui/Badge';
import BranchBadge from '../../../components/ui/BranchBadge';
import Card from '../../../components/ui/Card';
import ProjectForm from '../components/ProjectForm';
import useAuthStore from '../../../stores/useAuthStore';
import ReportTableSortHeader from '../../reports/components/report-table-sort-header';
import { PROJECT_ROLE_LABELS, PROJECT_STATUS_LABELS } from '../../../lib/constants';

const tableHeaderCellClass = 'py-4 px-6 text-[0.625rem] font-black text-on-surface uppercase tracking-widest border-b border-outline-variant/10';
const tableCellClass = 'py-5 px-6';

const getProjectLeads = (project) => {
  const members = project.members || [];
  return members
    .filter(member => member.roleInProject === 'LEAD' || member.roleInProject === 'DEPUTY')
    .map(member => ({
      ...member.user,
      roleInProject: member.roleInProject,
    }));
};

const getPrimaryLead = (project) => {
  const leads = getProjectLeads(project);
  return leads.find(lead => lead.roleInProject === 'LEAD') || leads[0];
};

const getDateTimestamp = (dateString) => {
  if (!dateString) return 0;
  const timestamp = new Date(dateString).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
};

const SORT_ACCESSORS = {
  manager: row => getPrimaryLead(row)?.fullName || '',
  name: row => `${row.name || ''} ${row.clientName || ''}`,
  status: row => PROJECT_STATUS_LABELS[row.status] || row.status || '',
  time: row => getDateTimestamp(row.startDate || row.endDate),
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

export default function ProjectsList() {
  const navigate = useNavigate();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const user = useAuthStore((state) => state.user);
  // MANAGER/BOD mặc định xem chi nhánh của mình; "Tất cả chi nhánh" gửi ALL để bỏ lọc.
  const isBranchScoped = ['MANAGER', 'BOD'].includes(user?.role) && !!user?.branch;
  const [branchFilter, setBranchFilter] = useState(isBranchScoped ? user.branch : 'ALL');
  const [sortState, setSortState] = useState({ key: 'name', direction: 'asc' });

  const { data, isLoading } = useQuery({
    queryKey: ['projects', page, statusFilter, branchFilter],
    queryFn: () => fetchProjects({ page, limit: 10, status: statusFilter, branch: branchFilter }),
    keepPreviousData: true,
  });

  const projects = data?.projects || [];
  const sortedProjects = sortRows({
    direction: sortState.direction,
    rows: projects,
    sortKey: sortState.key,
  });
  const totalPages = data?.totalPages || 1;

  const formatDate = (dateString) => {
    if (!dateString) return 'TBD';
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const handleSort = (key) => {
    setSortState(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc',
    }));
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;
    
    return (
      <div className="flex items-center space-x-2">
        <button 
          onClick={() => setPage(p => Math.max(1, p - 1))}
          disabled={page === 1}
          className="w-10 h-10 border border-outline-variant/10 flex items-center justify-center text-on-surface-variant hover:border-primary hover:text-primary transition-all disabled:opacity-50 disabled:hover:border-outline-variant/10 disabled:hover:text-on-surface-variant cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft size={16} />
        </button>
        
        {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
          <button 
            key={p}
            onClick={() => setPage(p)}
            className={`w-10 h-10 border flex items-center justify-center text-xs font-bold transition-all cursor-pointer ${
              p === page 
                ? 'bg-primary/10 text-primary border-primary/20' 
                : 'border-outline-variant/10 text-on-surface-variant hover:border-primary hover:text-primary'
            }`}
          >
            {p}
          </button>
        ))}
        
        <button 
          onClick={() => setPage(p => Math.min(totalPages, p + 1))}
          disabled={page === totalPages}
          className="w-10 h-10 border border-outline-variant/10 flex items-center justify-center text-on-surface-variant hover:border-primary hover:text-primary transition-all disabled:opacity-50 disabled:hover:border-outline-variant/10 disabled:hover:text-on-surface-variant cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-12">
      {/* Page Header Area */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 space-y-6 md:space-y-0">
        <div>
          <h2 className="text-4xl font-extrabold tracking-tighter text-on-surface mb-2">Danh mục Dự án</h2>
          <p className="text-on-surface-variant font-medium">Quản lý tiến độ kiến trúc và thi công hiện tại.</p>
        </div>
        <div className="flex items-center space-x-4">
          {/* Filter Chi nhánh */}
          <div className="relative">
            <select 
              value={branchFilter}
              onChange={(e) => { setBranchFilter(e.target.value); setPage(1); }}
              className="appearance-none bg-surface-container-high text-on-surface text-xs font-bold uppercase tracking-widest px-6 py-4 pr-12 border border-transparent hover:border-outline-variant/20 focus:ring-0 cursor-pointer outline-none transition-colors"
            >
              <option value="ALL">Tất cả chi nhánh</option>
              <option value="NORTH">Miền Bắc</option>
              <option value="CENTRAL">Miền Trung</option>
              <option value="SOUTH">Miền Nam</option>
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant" size={16} />
          </div>
          {/* Filter Trạng thái */}
          <div className="relative">
            <select 
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="appearance-none bg-surface-container-high text-on-surface text-xs font-bold uppercase tracking-widest px-6 py-4 pr-12 border border-transparent hover:border-outline-variant/20 focus:ring-0 cursor-pointer outline-none transition-colors"
            >
              <option value="">Tất cả dự án</option>
              <option value="PLANNING">Chuẩn bị</option>
              <option value="IN_PROGRESS">Đang tiến hành</option>
              <option value="COMPLETED">Hoàn thành</option>
              <option value="CANCELLED">Đã hủy</option>
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant" size={16} />
          </div>
          <button 
            onClick={() => setIsFormOpen(true)}
            className="bg-primary text-on-primary px-6 py-3 text-[0.6875rem] font-bold uppercase tracking-widest hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
          >
            + Tạo Dự án Mới
          </button>
        </div>
      </div>

      {/* Monolithic Table Block */}
      <Card className="p-0 overflow-hidden bg-surface-container-low">
        {isLoading ? (
          <div className="p-12 space-y-8">
            <SkeletonText lines={1} className="w-1/4" />
            <div className="space-y-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          </div>
        ) : projects.length === 0 ? (
          <div className="p-20 text-center flex flex-col items-center justify-center space-y-4">
             <div className="w-16 h-16 bg-surface-container-highest flex items-center justify-center rounded-full text-on-surface-variant mb-2">
                <FolderOpen size={32} />
             </div>
             <p className="text-on-surface font-bold text-lg">Không tìm thấy dự án nào.</p>
             <p className="text-sm text-on-surface-variant">Không có dự án nào khớp với bộ lọc của bạn.</p>
          </div>
        ) : (
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full min-w-[860px] text-left border-collapse">
              <thead>
                <tr className="bg-surface">
                  <ReportTableSortHeader currentKey={sortState.key} direction={sortState.direction} onSort={handleSort} sortKey="name">
                    Dự Án & Khách Hàng
                  </ReportTableSortHeader>
                  <ReportTableSortHeader currentKey={sortState.key} direction={sortState.direction} onSort={handleSort} sortKey="manager">
                    Quản lý
                  </ReportTableSortHeader>
                  <ReportTableSortHeader currentKey={sortState.key} direction={sortState.direction} onSort={handleSort} sortKey="time">
                    Thời gian
                  </ReportTableSortHeader>
                  <ReportTableSortHeader align="center" currentKey={sortState.key} direction={sortState.direction} onSort={handleSort} sortKey="status">
                    Trạng thái
                  </ReportTableSortHeader>
                  <th className={`${tableHeaderCellClass} text-right`}>Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/5">
                {sortedProjects.map((project) => {
                  const leads = getProjectLeads(project);
                  const primaryLead = getPrimaryLead(project);

                  return (
                    <tr 
                      key={project.id} 
                      onClick={() => navigate(`/projects/${project.id}`)}
                      className="group hover:bg-surface-container/50 transition-colors cursor-pointer"
                    >
                      <td className={tableCellClass}>
                        <div className="flex flex-col gap-1.5">
                          <span className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors">{project.name}</span>
                          <div className="flex items-center gap-2 flex-wrap">
                            <BranchBadge branch={project.branch} />
                            <span className="text-[10px] uppercase tracking-widest text-on-surface-variant line-clamp-1 max-w-[240px]">
                              {project.clientName ? `KH: ${project.clientName}` : (project.description || '')}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className={tableCellClass}>
                        {primaryLead ? (
                          <div className="flex items-center space-x-3">
                            <div className="relative">
                              <div className="w-10 h-10 bg-surface-container-high overflow-hidden grayscale">
                                <img 
                                  alt={primaryLead.fullName} 
                                  className="w-full h-full object-cover" 
                                  src={primaryLead.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(primaryLead.fullName || 'U')}&background=c89f59&color=000`} 
                                />
                              </div>
                              {leads.length > 1 && (
                                <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-[8px] font-bold text-on-primary flex items-center justify-center rounded-full">
                                  +{leads.length - 1}
                                </span>
                              )}
                            </div>
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-on-surface">{primaryLead.fullName}</span>
                              <span className="text-[10px] text-on-surface-variant uppercase tracking-widest mt-1">
                                {PROJECT_ROLE_LABELS[primaryLead.roleInProject]}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <span className="text-[10px] text-on-surface-variant uppercase tracking-widest">Chưa chỉ định</span>
                        )}
                      </td>
                      <td className={tableCellClass}>
                        <div className="flex items-center text-on-surface-variant space-x-2">
                          <Calendar size={14} className="text-primary/70" />
                          <span className="text-xs font-mono">
                            {formatDate(project.startDate)} - {formatDate(project.endDate)}
                          </span>
                        </div>
                      </td>
                      <td className={`${tableCellClass} text-center`}>
                        <Badge variant={
                          project.status === 'COMPLETED' ? 'success' : 
                          project.status === 'IN_PROGRESS' ? 'primary' : 
                          project.status === 'CANCELLED' ? 'error' : 'default'}
                        >
                          {PROJECT_STATUS_LABELS[project.status] || project.status.replace('_', ' ')}
                        </Badge>
                      </td>
                      <td className={`${tableCellClass} text-right`}>
                        <button className="text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer p-2 opacity-0 group-hover:opacity-100">
                          <MoreHorizontal size={20} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Pagination/Footer Stats */}
      {!isLoading && projects.length > 0 && (
        <div className="mt-8 flex items-center justify-between">
          <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
            Đang hiển thị {projects.length}/{data?.total || 0} dự án
          </p>
          {renderPagination()}
        </div>
      )}

      <ProjectForm 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
      />
    </div>
  );
}
