import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Filter, Users, Building2 } from 'lucide-react';
import { useTasks, useUpdateTaskStatus } from '../hooks/useTasks';
import { fetchProjects } from '../../projects/api/projectApi';
import KanbanBoard from '../components/KanbanBoard';
import EvidenceUploadModal from '../components/EvidenceUploadModal';
import TaskForm from '../components/TaskForm';
import EmptyState from '../../../components/ui/EmptyState';
import { Outlet } from 'react-router-dom';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../../lib/apiClient';
import CheckboxDropdown from '../../../components/ui/CheckboxDropdown';

export default function Tasks() {
  const queryClient = useQueryClient();
  const [projectIdsFilter, setProjectIdsFilter] = useState([]);
  const [prioritiesFilter, setPrioritiesFilter] = useState([]);
  
  const [uploadTaskId, setUploadTaskId] = useState(null);
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  const [defaultStatusForNewCard, setDefaultStatusForNewCard] = useState('');
  
  // Fetch projects for filter dropdown
  const { data: projectsRes } = useQuery({
    queryKey: ['projects', { limit: 100 }],
    queryFn: () => fetchProjects({ limit: 100 }),
  });
  const projects = projectsRes?.projects || [];

  const { data: res, isLoading, error } = useTasks({
    limit: 100,
    projectIds: projectIdsFilter.length > 0 ? projectIdsFilter.join(',') : undefined,
    priority: prioritiesFilter.length > 0 ? prioritiesFilter.join(',') : undefined,
  });

  const { mutate: updateStatus } = useUpdateTaskStatus();

  const tasks = res?.data?.tasks || [];

  const handleTaskStatusChange = (taskId, status) => {
    updateStatus({ taskId, status });
  };

  const createTaskInlineMutation = useMutation({
    mutationFn: async ({ title, status }) => {
      const targetProjectId = projectIdsFilter.length === 1 ? projectIdsFilter[0] : null;
      if (!targetProjectId) throw new Error('Vui lòng lọc duy nhất 1 dự án để thêm thẻ nhanh.');

      const payload = { title, status, priority: 'MEDIUM' };
      const res = await apiClient.post(`/projects/${targetProjectId}/tasks`, payload);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    }
  });

  const handleAddCardInline = (title, status) => {
    createTaskInlineMutation.mutate({ title, status });
  };

  const handleAddCardClick = (statusKey) => {
    setDefaultStatusForNewCard(statusKey);
    setIsTaskFormOpen(true);
  };

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-64px)] -m-12 pt-8 pb-4 overflow-hidden relative">
      {/* Header & Filters */}
      <div className="px-10 pb-6 flex flex-col md:flex-row md:justify-between items-start md:items-end z-40 gap-6 shrink-0 relative">
        <div>
          <h2 className="text-4xl font-extrabold tracking-tighter text-on-surface mb-2">Ma trận Công việc</h2>
          <p className="text-on-surface-variant font-medium">
             Giao diện quản lý toàn cục các dự án.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
          <CheckboxDropdown 
            title="Dự án" 
            options={projects.map(p => ({ label: p.name, value: p.id }))}
            selectedValues={projectIdsFilter}
            onChange={setProjectIdsFilter}
            icon={Building2}
          />

          <CheckboxDropdown 
            title="Độ ưu tiên" 
            options={[
              { label: 'Khẩn cấp', value: 'URGENT' },
              { label: 'Cao', value: 'HIGH' },
              { label: 'Trung bình', value: 'MEDIUM' },
              { label: 'Thấp', value: 'LOW' },
            ]}
            selectedValues={prioritiesFilter}
            onChange={setPrioritiesFilter}
            icon={Filter}
          />

          <button 
            onClick={() => handleAddCardClick('TODO')}
            className="bg-primary px-8 py-3 h-[38px] flex items-center justify-center text-on-primary font-bold text-sm tracking-widest uppercase active:scale-95 cubic-transition cursor-pointer rounded-sm hover:bg-primary-dim"
          >
            + THÊM THẺ
          </button>
        </div>
      </div>

      <div className="flex-1 px-10 pb-8 overflow-x-auto overflow-y-hidden custom-scrollbar">
        {error ? (
           <EmptyState message="Không thể tải dữ liệu công việc." />
        ) : (
          <KanbanBoard 
            tasks={tasks} 
            isLoading={isLoading} 
            onTaskStatusChange={handleTaskStatusChange}
            onUploadClick={(id) => setUploadTaskId(id)}
            onAddCardClick={handleAddCardClick}
            onAddCardInline={handleAddCardInline}
            activeProjectId={projectIdsFilter.length === 1 ? projectIdsFilter[0] : undefined}
          />
        )}
      </div>

      <EvidenceUploadModal 
        isOpen={!!uploadTaskId} 
        taskId={uploadTaskId} 
        onClose={() => setUploadTaskId(null)} 
      />

      <TaskForm 
        isOpen={isTaskFormOpen}
        onClose={() => setIsTaskFormOpen(false)}
        projectId={projectIdsFilter.length === 1 ? projectIdsFilter[0] : undefined}
      />

      <Outlet />
    </div>
  );
}
