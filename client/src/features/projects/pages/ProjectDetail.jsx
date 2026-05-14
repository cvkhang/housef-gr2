import { useState } from 'react';
import { useParams, NavLink, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { fetchProjectById, updateProjectStatus, deleteProject } from '../api/projectApi';
import apiClient from '@/lib/apiClient';
import Skeleton from '../../../components/ui/Skeleton';
import Badge from '../../../components/ui/Badge';
import BranchBadge from '../../../components/ui/BranchBadge';
import { Calendar, MapPin, User, Phone, Mail, FolderOpen, ChevronLeft, Building2, LayoutGrid, GanttChart as GanttIcon } from 'lucide-react';
import { formatDate } from '../../../lib/utils';
import { PROJECT_TYPE_LABELS, PROJECT_STATUS_LABELS } from '../../../lib/constants';
import TaskForm from '../../tasks/components/TaskForm';
import KanbanBoard from '../../tasks/components/KanbanBoard';
import GanttChart from '../components/GanttChart';
import { BurndownChart } from '../../reports/components/BurndownChart';
import ProjectMembersModal from '../components/ProjectMembersModal';
import ProjectForm from '../components/ProjectForm';
import { Outlet } from 'react-router-dom';

const formatCurrency = (value) => {
  if (!value) return '—';
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(value);
};

export default function ProjectDetail() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  const [isMembersModalOpen, setIsMembersModalOpen] = useState(false);
  const [isEditProjectOpen, setIsEditProjectOpen] = useState(false);
  const [viewTab, setViewTab] = useState('kanban');

  const { data: project, isLoading, error } = useQuery({
    queryKey: ['projects', projectId],
    queryFn: () => fetchProjectById(projectId),
    enabled: !!projectId,
  });

  // Burndown data - only fetch when timeline tab is active
  const { data: burndownRes, isLoading: isLoadingBurndown } = useQuery({
    queryKey: ['burndown', projectId],
    queryFn: async () => {
      const res = await apiClient.get(`/reports/burndown/${projectId}`);
      return res.data.data;
    },
    enabled: !!projectId && viewTab === 'timeline',
  });

  const updateStatusMutation = useMutation({
    mutationFn: (status) => updateProjectStatus(projectId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteProject(projectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      navigate('/projects');
    }
  });

  const { mutate: updateTaskStatus } = useMutation({
    mutationFn: async ({ taskId, status }) => {
      const res = await apiClient.patch(`/tasks/${taskId}/status`, { status });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', projectId] });
    }
  });

  const handleTaskStatusChange = (taskId, status) => {
    updateTaskStatus({ taskId, status });
  };

  const handleAddCardClick = () => {
    setIsTaskFormOpen(true);
  };

  const handleDelete = () => {
    if (window.confirm('Bạn có chắc chắn muốn xóa dự án này? Thao tác không thể hoàn tác.')) {
      deleteMutation.mutate();
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-4">
        <FolderOpen size={48} className="text-on-surface-variant opacity-50" />
        <p className="text-on-surface text-lg font-bold">Không tìm thấy dự án</p>
        <NavLink to="/projects" className="text-primary text-sm hover:underline">Quay lại danh sách</NavLink>
      </div>
    );
  }

  const tasks = project.tasks || [];
  const leads = project.leads || [];
  const deputies = project.deputies || [];
  const allMembers = project.members || [];
  const memberCount = allMembers.length;

  return (
    <div className="space-y-12 pb-20 overflow-x-hidden">
      {/* Header */}
      <div className="space-y-6">
        <NavLink to="/projects" className="inline-flex items-center text-xs font-bold text-on-surface-variant uppercase tracking-widest hover:text-primary transition-colors">
          <ChevronLeft size={16} className="mr-1" /> Danh sách Dự án
        </NavLink>
        
        <div className="flex flex-col md:flex-row md:items-end justify-between space-y-6 md:space-y-0">
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-on-surface mb-3 leading-tight">
              {project.name}
            </h1>
            <div className="flex items-center gap-3 flex-wrap">
              <BranchBadge branch={project.branch} />
              {project.description && (
                <p className="text-on-surface-variant text-sm max-w-2xl leading-relaxed">
                  {project.description}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="relative">
              <select 
                value={project.status} 
                onChange={(e) => updateStatusMutation.mutate(e.target.value)}
                disabled={updateStatusMutation.isPending}
                className="appearance-none bg-surface-container-high text-on-surface text-[10px] font-bold uppercase tracking-widest px-4 py-2 pr-8 border border-transparent hover:border-outline-variant/20 focus:ring-0 cursor-pointer outline-none transition-colors opacity-90 disabled:opacity-50"
              >
                {Object.entries(PROJECT_STATUS_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
              <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant">
                <ChevronLeft size={12} className="-rotate-90" />
              </div>
            </div>

            <button 
              onClick={() => setIsEditProjectOpen(true)}
              className="bg-surface-container-high hover:bg-surface-container-highest px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-on-surface transition-colors cursor-pointer"
            >
              Sửa Dự án
            </button>
            <button 
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="bg-error/10 hover:bg-error text-error hover:text-on-error px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors cursor-pointer disabled:opacity-50"
            >
              Xóa
            </button>
          </div>
        </div>
      </div>

      {/* Info Grid - Quản lý + Khách hàng + Thi công + Tiến độ */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-1">
        
        {/* Quản lý Dự án */}
        <div className="bg-surface-container-low p-8 outline outline-1 outline-outline-variant/10">
          <div className="flex justify-between items-center mb-4">
            <p className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-[0.2em]">Quản lý Dự án</p>
            <button 
              onClick={() => setIsMembersModalOpen(true)} 
              className="text-primary text-[10px] font-bold uppercase tracking-widest hover:underline cursor-pointer"
            >
              Thành viên ({memberCount})
            </button>
          </div>
          <div className="space-y-3">
            {leads.map(lead => (
              <div key={lead.id} className="flex items-center space-x-3">
                <div className="w-9 h-9 bg-surface-container-high overflow-hidden grayscale shrink-0">
                  <img 
                    alt={lead.fullName} 
                    className="w-full h-full object-cover" 
                    src={lead.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(lead.fullName || 'U')}&background=c89f59&color=000`} 
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-on-surface text-sm truncate">{lead.fullName}</p>
                  <p className="text-[10px] text-primary uppercase tracking-wider font-bold">Trưởng DA</p>
                </div>
              </div>
            ))}
            {deputies.map(dep => (
              <div key={dep.id} className="flex items-center space-x-3">
                <div className="w-9 h-9 bg-surface-container-high overflow-hidden grayscale shrink-0">
                  <img 
                    alt={dep.fullName} 
                    className="w-full h-full object-cover" 
                    src={dep.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(dep.fullName || 'U')}&background=c89f59&color=000`} 
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-on-surface text-sm truncate">{dep.fullName}</p>
                  <p className="text-[10px] text-on-surface-variant uppercase tracking-wider">Phó DA</p>
                </div>
              </div>
            ))}
            {leads.length === 0 && deputies.length === 0 && (
              <p className="text-sm text-on-surface-variant">Chưa chỉ định quản lý</p>
            )}
          </div>
        </div>

        {/* Khách hàng */}
        <div className="bg-surface-container-low p-8 outline outline-1 outline-outline-variant/10">
          <p className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-[0.2em] mb-4">Khách hàng</p>
          {project.clientName ? (
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <User size={14} className="text-primary shrink-0" />
                <span className="font-bold text-on-surface text-sm">{project.clientName}</span>
              </div>
              {project.clientPhone && (
                <div className="flex items-center space-x-2">
                  <Phone size={14} className="text-on-surface-variant shrink-0" />
                  <span className="text-sm text-on-surface-variant">{project.clientPhone}</span>
                </div>
              )}
              {project.clientEmail && (
                <div className="flex items-center space-x-2">
                  <Mail size={14} className="text-on-surface-variant shrink-0" />
                  <span className="text-sm text-on-surface-variant truncate">{project.clientEmail}</span>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-on-surface-variant">Chưa có thông tin</p>
          )}
        </div>

        {/* Thông tin Thi công */}
        <div className="bg-surface-container-low p-8 outline outline-1 outline-outline-variant/10">
          <p className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-[0.2em] mb-4">Thi công</p>
          <div className="space-y-3">
            <div className="flex items-center text-on-surface font-medium space-x-2">
              <Calendar size={14} className="text-primary shrink-0" />
              <span className="text-sm">{formatDate(project.startDate)} — {formatDate(project.endDate)}</span>
            </div>
            {project.address && (
              <div className="flex items-start space-x-2">
                <MapPin size={14} className="text-on-surface-variant shrink-0 mt-0.5" />
                <span className="text-sm text-on-surface-variant leading-snug">{project.address}</span>
              </div>
            )}
            {project.projectType && (
              <div className="flex items-center space-x-2">
                <Building2 size={14} className="text-on-surface-variant shrink-0" />
                <span className="text-sm text-on-surface-variant">{PROJECT_TYPE_LABELS[project.projectType] || project.projectType}</span>
              </div>
            )}
          </div>
        </div>

        {/* Tiến độ + Tài chính */}
        <div className="bg-surface-container-low p-8 outline outline-1 outline-outline-variant/10 flex flex-col justify-between">
          <div>
            <p className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-[0.2em] mb-4">Tiến độ & Tài chính</p>
            <div className="space-y-3">
              <div className="flex justify-between text-sm font-bold tracking-tighter text-on-surface">
                <span>Hoàn thành</span>
                <span className="text-primary">{Math.round(project.stats?.progressPercentage || 0)}%</span>
              </div>
              <div className="h-1 w-full bg-surface-container-highest">
                <div className="h-full bg-primary transition-all duration-500" style={{ width: `${project.stats?.progressPercentage || 0}%` }}></div>
              </div>
            </div>
          </div>
          {(project.budget || project.actualCost) && (
            <div className="mt-4 pt-4 border-t border-outline-variant/10 space-y-1">
              {project.budget && (
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-on-surface-variant uppercase tracking-wider">Ngân sách</span>
                  <span className="text-xs font-bold text-on-surface">{formatCurrency(project.budget)}</span>
                </div>
              )}
              {project.actualCost > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-on-surface-variant uppercase tracking-wider">Đã chi</span>
                  <span className="text-xs font-bold text-on-surface">{formatCurrency(project.actualCost)}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Ghi chú */}
      {project.notes && (
        <div className="bg-surface-container-low p-8 outline outline-1 outline-outline-variant/10">
          <p className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-[0.2em] mb-3">Ghi chú nội bộ</p>
          <p className="text-sm text-on-surface leading-relaxed whitespace-pre-wrap">{project.notes}</p>
        </div>
      )}

      {/* Task View Section with Tabs */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-1 border-b border-outline-variant/10">
            <button
              onClick={() => setViewTab('kanban')}
              className={`flex items-center gap-2 px-6 py-3 text-[0.6875rem] uppercase tracking-[0.15em] font-bold transition-all relative ${
                viewTab === 'kanban' ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              Kanban
              {viewTab === 'kanban' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />}
            </button>
            <button
              onClick={() => setViewTab('timeline')}
              className={`flex items-center gap-2 px-6 py-3 text-[0.6875rem] uppercase tracking-[0.15em] font-bold transition-all relative ${
                viewTab === 'timeline' ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <GanttIcon className="w-4 h-4" />
              Timeline
              {viewTab === 'timeline' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />}
            </button>
          </div>

          <button 
            onClick={() => setIsTaskFormOpen(true)}
            className="bg-primary text-on-primary px-6 py-3 text-xs font-bold uppercase tracking-widest hover:brightness-110 transition-all active:scale-95 cursor-pointer"
          >
            + Thêm Công việc
          </button>
        </div>

        {viewTab === 'kanban' && (
          <div className="bg-surface-container-low border border-outline-variant/10 overflow-x-auto min-h-[400px] p-4">
            <KanbanBoard 
              tasks={tasks} 
              isLoading={false} 
              onTaskStatusChange={handleTaskStatusChange}
              onAddCardClick={handleAddCardClick}
            />
          </div>
        )}

        {viewTab === 'timeline' && (
          <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 overflow-hidden w-full">
            <GanttChart
              tasks={tasks}
              projectStart={project.startDate}
              projectEnd={project.endDate}
            />
            <BurndownChart
              burndownData={burndownRes}
              isLoading={isLoadingBurndown}
            />
          </div>
        )}
      </div>

      <TaskForm 
        isOpen={isTaskFormOpen} 
        onClose={() => setIsTaskFormOpen(false)} 
        projectId={projectId} 
      />

      <ProjectMembersModal
        isOpen={isMembersModalOpen}
        onClose={() => setIsMembersModalOpen(false)}
        project={project}
      />

      <ProjectForm 
        isOpen={isEditProjectOpen}
        onClose={() => setIsEditProjectOpen(false)}
        project={project}
      />

      <Outlet />
    </div>
  );
}
