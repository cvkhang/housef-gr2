import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { FolderOpen, Pencil, Plus, Trash2, Users } from 'lucide-react';
import BranchBadge from '../../../components/ui/BranchBadge';
import Button from '../../../components/ui/Button';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import EmptyState from '../../../components/ui/EmptyState';
import PageHeader from '../../../components/ui/PageHeader';
import ProgressBar from '../../../components/ui/ProgressBar';
import Select from '../../../components/ui/Select';
import Skeleton from '../../../components/ui/Skeleton';
import StatusBadge from '../../../components/ui/StatusBadge';
import Tabs from '../../../components/ui/Tabs';
import { PROJECT_ROLE_LABELS, PROJECT_STATUS_LABELS, PROJECT_STATUS_TONES, PROJECT_TYPE_LABELS } from '../../../lib/constants';
import { formatDateVN, formatMoney } from '../../../lib/format';
import useSearchParamState from '../../../lib/use-search-param-state';
import useAuthStore from '../../../stores/useAuthStore';
import { BurndownChart } from '../../reports/components/BurndownChart';
import { fetchBurndown } from '../../reports/api/reportApi';
import AcceptancePanel from '../../acceptances/components/acceptance-panel';
import PaymentPanel from '../../payments/components/payment-panel';
import { useProjectContract } from '../../contracts/hooks/useContract';
import ContractPanel from '../../contracts/components/ContractPanel';
import DesignPanel from '../../designs/components/DesignPanel';
import MaterialPanel from '../../materials/components/material-panel';
import WarrantyPanel from '../../warranty/components/warranty-panel';
import KanbanBoard from '../../tasks/components/KanbanBoard';
import TaskForm from '../../tasks/components/TaskForm';
import { useUpdateTaskStatus } from '../../tasks/hooks/useTasks';
import { deleteProject, fetchProjectById, updateProjectStatus } from '../api/projectApi';
import GanttChart from '../components/GanttChart';
import ProjectForm from '../components/ProjectForm';
import ProjectMembersModal from '../components/ProjectMembersModal';

const STATUS_OPTIONS = Object.entries(PROJECT_STATUS_LABELS).map(([value, label]) => ({ value, label }));
const VIEW_TABS = [
  { value: 'kanban', label: 'Công việc' },
  { value: 'timeline', label: 'Tiến độ' },
  { value: 'contract', label: 'Hợp đồng' },
  { value: 'designs', label: 'Thiết kế' },
  { value: 'acceptance', label: 'Nghiệm thu' },
];

function InfoItem({ label, children }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-text-secondary">{label}</dt>
      <dd className="mt-1 text-sm text-text">{children}</dd>
    </div>
  );
}

export default function ProjectDetail() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const role = useAuthStore((state) => state.user?.role);
  const userId = useAuthStore((state) => state.user?.id);
  const canManage = ['ADMIN', 'MANAGER'].includes(role);

  const [view, setView] = useSearchParamState('view', 'kanban');
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  const [isMembersOpen, setIsMembersOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const projectQuery = useQuery({
    queryKey: ['projects', projectId],
    queryFn: () => fetchProjectById(projectId),
    enabled: Boolean(projectId),
  });

  const burndownQuery = useQuery({
    queryKey: ['burndown', projectId],
    queryFn: () => fetchBurndown(projectId),
    enabled: Boolean(projectId) && view === 'timeline',
  });

  const updateStatus = useMutation({
    mutationFn: (status) => updateProjectStatus(projectId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Đã đổi trạng thái dự án');
    },
  });

  const remove = useMutation({
    mutationFn: () => deleteProject(projectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Đã xóa dự án');
      navigate('/projects');
    },
  });

  const { mutate: updateTaskStatus } = useUpdateTaskStatus();

  if (projectQuery.isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-16 w-1/2" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  const project = projectQuery.data;
  if (projectQuery.isError || !project) {
    return (
      <EmptyState
        icon={FolderOpen}
        title="Không tìm thấy dự án"
        description="Dự án có thể đã bị xóa, hoặc bạn không phải thành viên của dự án này."
        action={
          <Link to="/projects" className="text-sm font-medium text-brand-text hover:underline">
            Về danh sách dự án
          </Link>
        }
      />
    );
  }

  const tasks = project.tasks ?? [];
  const managers = [
    ...(project.leads ?? []).map((u) => ({ ...u, role: 'LEAD' })),
    ...(project.deputies ?? []).map((u) => ({ ...u, role: 'DEPUTY' })),
  ];
  const progress = project.stats?.progressPercentage ?? 0;

  const projectRole = project.members?.find((member) => member.userId === userId)?.roleInProject;
  const showMaterials = ['ADMIN', 'BOD'].includes(role) || ['LEAD', 'DEPUTY', 'WORKER', 'SUPERVISOR'].includes(projectRole);
  const showWarranty = ['ADMIN', 'BOD'].includes(role) || ['LEAD', 'DEPUTY'].includes(projectRole);
  const tabs = [
    ...VIEW_TABS,
    ...(showMaterials ? [{ value: 'materials', label: 'Vật tư' }] : []),
    ...(showWarranty ? [{ value: 'warranty', label: 'Bảo hành' }] : []),
  ];

  return (
    <div>
      <PageHeader
        title={project.name}
        actions={
          canManage && (
            <>
              <Button variant="secondary" icon={Users} onClick={() => setIsMembersOpen(true)}>
                Thành viên ({project.members?.length ?? 0})
              </Button>
              <Button variant="secondary" icon={Pencil} onClick={() => setIsEditOpen(true)}>
                Sửa thông tin
              </Button>
              <Button variant="ghost" icon={Trash2} onClick={() => setIsDeleteOpen(true)} aria-label="Xóa dự án" title="Xóa dự án" />
            </>
          )
        }
      >
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <StatusBadge tone={PROJECT_STATUS_TONES[project.status]}>{PROJECT_STATUS_LABELS[project.status]}</StatusBadge>
          <BranchBadge branch={project.branch} />
          {project.projectType && <span className="text-sm text-text-secondary">{PROJECT_TYPE_LABELS[project.projectType]}</span>}
        </div>
      </PageHeader>

      <section className="mb-6 rounded-md border border-border bg-surface p-4 md:p-6">
        <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 xl:grid-cols-4">
          <InfoItem label="Tiến độ">
            <ProgressBar value={progress} label="Tiến độ dự án" />
            <span className="mt-1 block text-xs text-text-secondary tabular-nums">
              {project.stats?.doneTasks ?? 0}/{project.stats?.totalTasks ?? 0} công việc hoàn thành
            </span>
          </InfoItem>
          <InfoItem label="Thời gian">
            <span className="tabular-nums">
              {formatDateVN(project.startDate) || 'Chưa có'} – {formatDateVN(project.endDate) || 'Chưa có'}
            </span>
          </InfoItem>
          {'budget' in project && (
            <InfoItem label="Ngân sách nội bộ">
              <span className="tabular-nums">
                {project.budget ? formatMoney(project.budget) : 'Chưa nhập'}
                {project.actualCost != null && <span className="block text-text-secondary">Vật tư đã duyệt {formatMoney(project.actualCost)}</span>}
              </span>
            </InfoItem>
          )}
          {canManage && (
            <InfoItem label="Trạng thái dự án">
              <Select
                aria-label="Đổi trạng thái dự án"
                options={STATUS_OPTIONS}
                value={project.status}
                disabled={updateStatus.isPending}
                onChange={(e) => updateStatus.mutate(e.target.value)}
              />
            </InfoItem>
          )}
          <InfoItem label="Khách hàng">
            {project.customer ? (
              <>
                <span className="block font-medium">{project.customer.name}</span>
                {project.customer.phone && (
                  <a href={`tel:${project.customer.phone}`} className="block text-text-secondary tabular-nums hover:underline">
                    {project.customer.phone}
                  </a>
                )}
                {project.customer.email && <span className="block truncate text-text-secondary">{project.customer.email}</span>}
              </>
            ) : (
              <span className="text-text-secondary">Chưa có thông tin</span>
            )}
          </InfoItem>
          <InfoItem label="Địa chỉ thi công">{project.address || <span className="text-text-secondary">Chưa có</span>}</InfoItem>
          <InfoItem label="Quản lý dự án">
            {managers.length > 0 ? (
              managers.map((u) => (
                <span key={`${u.role}-${u.id}`} className="block">
                  {u.fullName} <span className="text-text-secondary">· {PROJECT_ROLE_LABELS[u.role]}</span>
                </span>
              ))
            ) : (
              <span className="text-text-secondary">Chưa phân công</span>
            )}
          </InfoItem>
          {project.description && <InfoItem label="Mô tả">{project.description}</InfoItem>}
        </dl>
        {project.notes && (
          <div className="mt-4 border-t border-border pt-4">
            <p className="text-sm text-text-secondary">Ghi chú nội bộ</p>
            <p className="mt-1 text-sm whitespace-pre-wrap text-text">{project.notes}</p>
          </div>
        )}
      </section>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <Tabs items={tabs} value={view} onChange={setView} label="Nội dung dự án" className="flex-1" />
        {(view === 'kanban' || view === 'timeline') && (
          <Button icon={Plus} onClick={() => setIsTaskFormOpen(true)}>
            Thêm công việc
          </Button>
        )}
      </div>

      {view === 'contract' ? (
        <ContractPanel projectId={projectId} />
      ) : view === 'designs' ? (
        <DesignPanel projectId={projectId} />
      ) : view === 'acceptance' ? (
        <ProjectAcceptanceAndPayments projectId={projectId} />
      ) : view === 'materials' && showMaterials ? (
        <MaterialPanel key={projectId} projectId={projectId} />
      ) : view === 'warranty' && showWarranty ? (
        <WarrantyPanel key={projectId} projectId={projectId} members={project.members} />
      ) : view === 'timeline' ? (
        <div className="flex flex-col gap-6">
          <GanttChart tasks={tasks} projectStart={project.startDate} projectEnd={project.endDate} />
          <BurndownChart burndownData={burndownQuery.data} isLoading={burndownQuery.isLoading} />
        </div>
      ) : (
        <KanbanBoard
          tasks={tasks}
          isLoading={false}
          onTaskStatusChange={(taskId, status) => updateTaskStatus({ taskId, status })}
          onAddCardClick={() => setIsTaskFormOpen(true)}
        />
      )}

      <TaskForm isOpen={isTaskFormOpen} onClose={() => setIsTaskFormOpen(false)} projectId={projectId} />
      <ProjectMembersModal isOpen={isMembersOpen} onClose={() => setIsMembersOpen(false)} project={project} />
      <ProjectForm isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} project={project} />
      <ConfirmDialog
        open={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={() => remove.mutate()}
        loading={remove.isPending}
        tone="danger"
        title={`Xóa dự án "${project.name}"?`}
        description="Dự án và toàn bộ công việc, minh chứng bên trong sẽ bị xóa. Không thể hoàn tác."
        confirmLabel="Xóa dự án"
      />

    </div>
  );
}

function ProjectAcceptanceAndPayments({ projectId }) {
  const contractQuery = useProjectContract(projectId);
  const permissions = contractQuery.data?.contract?.permissions ?? contractQuery.data?.permissions;
  return (
    <div className="space-y-6">
      <AcceptancePanel projectId={projectId} canManage={permissions?.canManage} />
      {permissions?.canViewFinance && <PaymentPanel projectId={projectId} canManage={permissions.canManage} />}
    </div>
  );
}
