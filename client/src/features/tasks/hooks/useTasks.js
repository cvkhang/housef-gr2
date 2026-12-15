import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { taskApi } from '../api/taskApi';

export function useTasks(params = {}) {
  return useQuery({
    queryKey: ['tasks', params],
    queryFn: () => taskApi.getTasks(params),
    keepPreviousData: true,
    staleTime: 5 * 60 * 1000,
  });
}

export function useProjectTasks(projectId, params = {}) {
  return useQuery({
    queryKey: ['projects', projectId, 'tasks', params],
    queryFn: () => taskApi.getProjectTasks(projectId, params),
    enabled: !!projectId,
    keepPreviousData: true,
  });
}

export function useTaskDetails(taskId) {
  return useQuery({
    queryKey: ['tasks', taskId],
    queryFn: () => taskApi.getTaskById(taskId),
    enabled: !!taskId,
  });
}

export function useUpdateTaskStatus() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ taskId, status }) => taskApi.updateTaskStatus(taskId, status),
    onSuccess: (task) => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      if (task.warrantyRequestId) queryClient.invalidateQueries({ queryKey: ['warranty', String(task.projectId)] });
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ taskId, updateData }) => taskApi.updateTask(taskId, updateData),
    onSuccess: (_, { taskId }) => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['tasks', taskId] });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (taskId) => taskApi.deleteTask(taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useUploadTaskAttachment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, files }) => taskApi.uploadTaskAttachment(taskId, files),
    onSuccess: (_, { taskId }) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', taskId] });
    },
  });
}

export function useSetEvidenceVisibility(taskId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ evidenceId, hidden }) => taskApi.setEvidenceVisibility(evidenceId, hidden),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks', taskId] }),
  });
}

export function useCreateReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, reviewData }) => taskApi.createReview(taskId, reviewData),
    onSuccess: (_, { taskId }) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', taskId] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['warranty'] });
    },
  });
}

export function useTaskComments(taskId) {
  return useQuery({
    queryKey: ['tasks', taskId, 'comments'],
    queryFn: () => taskApi.getComments(taskId),
    enabled: !!taskId,
  });
}

export function useCreateComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, content }) => taskApi.createComment(taskId, content),
    onSuccess: (_, { taskId }) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', taskId, 'comments'] });
    },
  });
}

export function useUploadEvidence() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, files }) => taskApi.uploadEvidence(taskId, files),
    onSuccess: (_, { taskId }) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', taskId] });
    },
  });
}
