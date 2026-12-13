import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Outlet } from 'react-router-dom';
import { Building2, Filter, Plus } from 'lucide-react';
import Button from '../../../components/ui/Button';
import CheckboxDropdown from '../../../components/ui/CheckboxDropdown';
import EmptyState from '../../../components/ui/EmptyState';
import PageHeader from '../../../components/ui/PageHeader';
import { PRIORITY_LABELS } from '../../../lib/constants';
import { fetchProjects } from '../../projects/api/projectApi';
import { taskApi } from '../api/taskApi';
import EvidenceUploadDrawer from '../components/evidence-upload-drawer';
import KanbanBoard from '../components/KanbanBoard';
import TaskForm from '../components/TaskForm';
import { useTasks, useUpdateTaskStatus } from '../hooks/useTasks';

const PRIORITY_OPTIONS = Object.entries(PRIORITY_LABELS)
  .reverse()
  .map(([value, label]) => ({ value, label }));

export default function Tasks() {
  const queryClient = useQueryClient();
  const [projectIdsFilter, setProjectIdsFilter] = useState([]);
  const [prioritiesFilter, setPrioritiesFilter] = useState([]);
  const [uploadTaskId, setUploadTaskId] = useState(null);
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);

  const projectsQuery = useQuery({
    queryKey: ['projects', { limit: 100 }],
    queryFn: () => fetchProjects({ limit: 100 }),
  });
  const projects = projectsQuery.data?.projects ?? [];

  const tasksQuery = useTasks({
    limit: 100,
    projectIds: projectIdsFilter.length > 0 ? projectIdsFilter.join(',') : undefined,
    priority: prioritiesFilter.length > 0 ? prioritiesFilter.join(',') : undefined,
  });
  const tasks = tasksQuery.data?.data?.tasks ?? [];

  const { mutate: updateStatus } = useUpdateTaskStatus();
  // Thêm nhanh chỉ khi đang lọc đúng một dự án (biết thêm vào dự án nào).
  const singleProjectId = projectIdsFilter.length === 1 ? projectIdsFilter[0] : undefined;

  const createInline = useMutation({
    mutationFn: ({ title, status }) => taskApi.createTask(singleProjectId, { title, status, priority: 'MEDIUM' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });

  return (
    <div>
      <PageHeader
        title="Công việc"
        description="Công việc của các dự án bạn tham gia, kéo thẻ để đổi trạng thái."
        actions={<Button icon={Plus} onClick={() => setIsTaskFormOpen(true)}>Tạo công việc</Button>}
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <CheckboxDropdown
          title="Dự án"
          options={projects.map((p) => ({ label: p.name, value: p.id }))}
          selectedValues={projectIdsFilter}
          onChange={setProjectIdsFilter}
          icon={Building2}
        />
        <CheckboxDropdown
          title="Độ ưu tiên"
          options={PRIORITY_OPTIONS}
          selectedValues={prioritiesFilter}
          onChange={setPrioritiesFilter}
          icon={Filter}
        />
      </div>

      {tasksQuery.isError ? (
        <EmptyState
          title="Không tải được công việc"
          description="Kiểm tra kết nối mạng rồi thử lại."
          action={<Button variant="secondary" onClick={() => tasksQuery.refetch()}>Thử lại</Button>}
        />
      ) : (
        <KanbanBoard
          tasks={tasks}
          isLoading={tasksQuery.isLoading}
          onTaskStatusChange={(taskId, status) => updateStatus({ taskId, status })}
          onUploadClick={setUploadTaskId}
          onAddCardInline={(title, status) => createInline.mutate({ title, status })}
          activeProjectId={singleProjectId}
        />
      )}

      <EvidenceUploadDrawer isOpen={Boolean(uploadTaskId)} taskId={uploadTaskId} onClose={() => setUploadTaskId(null)} />
      <TaskForm isOpen={isTaskFormOpen} onClose={() => setIsTaskFormOpen(false)} projectId={singleProjectId} />

      <Outlet />
    </div>
  );
}
