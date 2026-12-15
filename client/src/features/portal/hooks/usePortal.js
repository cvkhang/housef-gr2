import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchPortalPhotos, fetchPortalProject, fetchPortalProjects, fetchPortalTasks } from '../api/portalApi';

export const usePortalProjects = () =>
  useQuery({ queryKey: ['portal', 'projects'], queryFn: fetchPortalProjects });

export const usePortalProject = (id) =>
  useQuery({ queryKey: ['portal', 'projects', id], queryFn: () => fetchPortalProject(id), enabled: Boolean(id) });

export const usePortalTasks = (id, params) =>
  useQuery({
    queryKey: ['portal', 'projects', id, 'tasks', params],
    queryFn: () => fetchPortalTasks(id, params),
    enabled: Boolean(id),
    placeholderData: keepPreviousData,
  });

// URL ảnh ký có hạn 1 giờ: giữ cache ngắn hơn hạn để không hiện ảnh hỏng.
export const usePortalPhotos = (id, params) =>
  useQuery({
    queryKey: ['portal', 'projects', id, 'photos', params],
    queryFn: () => fetchPortalPhotos(id, params),
    enabled: Boolean(id),
    placeholderData: keepPreviousData,
    staleTime: 30 * 60 * 1000,
    gcTime: 45 * 60 * 1000,
  });
