import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createDesign, decideDesignOnBehalf, fetchDesign, fetchDesigns, uploadDesignVersion } from '../api/designApi';

export const useDesigns = (projectId, params) =>
  useQuery({
    queryKey: ['designs', 'project', projectId, params],
    queryFn: () => fetchDesigns(projectId, params),
    enabled: Boolean(projectId),
    placeholderData: keepPreviousData,
  });

export const useDesign = (id) =>
  useQuery({ queryKey: ['designs', 'detail', id], queryFn: () => fetchDesign(id), enabled: Boolean(id) });

// Mọi thao tác đổi trạng thái phiên bản: làm mới cả danh sách và chi tiết bản vẽ.
const useDesignMutation = (mutationFn) => {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['designs'] }) });
};

export const useCreateDesign = (projectId) => useDesignMutation((payload) => createDesign(projectId, payload));

export const useUploadDesignVersion = () => useDesignMutation(({ designId, ...payload }) => uploadDesignVersion(designId, payload));

export const useDecideDesignOnBehalf = () =>
  useDesignMutation(({ versionId, approved, ...payload }) => decideDesignOnBehalf(versionId, approved, payload));
