import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { saveBlob } from '../../../lib/utils';
import {
  decidePortalChangeOrder,
  decidePortalDesignVersion,
  downloadPortalChangeOrderPdf,
  fetchPortalChangeOrder,
  fetchPortalChangeOrders,
  fetchPortalDesign,
  fetchPortalDesigns,
  fetchPortalPhotos,
  fetchPortalProject,
  fetchPortalProjects,
  fetchPortalTasks,
} from '../api/portalApi';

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

export const usePortalChangeOrders = (projectId, params) =>
  useQuery({
    queryKey: ['portal', 'projects', projectId, 'change-orders', params],
    queryFn: () => fetchPortalChangeOrders(projectId, params),
    enabled: Boolean(projectId),
    placeholderData: keepPreviousData,
  });

export const usePortalChangeOrder = (id) =>
  useQuery({ queryKey: ['portal', 'change-orders', id], queryFn: () => fetchPortalChangeOrder(id), enabled: Boolean(id) });

// Duyệt xong thì số phiếu chờ duyệt, danh sách và giá trị hợp đồng đều đổi: làm mới cả cổng.
export const useDecidePortalChangeOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, approved, note }) => decidePortalChangeOrder(id, approved, note),
    onSuccess: () => Promise.all([
      queryClient.invalidateQueries({ queryKey: ['portal'] }),
      queryClient.invalidateQueries({ queryKey: ['payments'] }),
    ]),
  });
};

export const useDownloadPortalChangeOrderPdf = () =>
  useMutation({
    mutationFn: ({ id }) => downloadPortalChangeOrderPdf(id),
    onSuccess: (blob, { fileName }) => saveBlob(blob, fileName),
  });

// URL bản vẽ ký có hạn 1 giờ: giữ cache ngắn hơn hạn.
export const usePortalDesigns = (projectId, params) =>
  useQuery({
    queryKey: ['portal', 'projects', projectId, 'designs', params],
    queryFn: () => fetchPortalDesigns(projectId, params),
    enabled: Boolean(projectId),
    placeholderData: keepPreviousData,
  });

export const usePortalDesign = (id) =>
  useQuery({
    queryKey: ['portal', 'designs', id],
    queryFn: () => fetchPortalDesign(id),
    enabled: Boolean(id),
    staleTime: 30 * 60 * 1000,
    gcTime: 45 * 60 * 1000,
  });

export const useDecidePortalDesign = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ versionId, approved, note }) => decidePortalDesignVersion(versionId, approved, note),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['portal'] }),
  });
};
