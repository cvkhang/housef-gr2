
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchHandoverOptions, fetchWarranty, fetchWarrantyRequest } from '../api/warranty-api';

export function useWarranty(projectId, portal, params) {
  return useQuery({
    queryKey: ['warranty', projectId, portal, 'list', params],
    queryFn: () => fetchWarranty(projectId, portal, params),
    refetchOnMount: 'always',
    refetchInterval: portal ? 60000 : false,
  });
}

export function useWarrantyRequest(projectId, id, portal, params) {
  return useQuery({
    queryKey: ['warranty', projectId, portal, 'detail', id, params],
    queryFn: () => fetchWarrantyRequest(projectId, id, portal, params),
    refetchOnMount: 'always',
    refetchInterval: portal ? 60000 : false,
  });
}

export function useHandoverOptions(projectId, params) {
  return useQuery({
    queryKey: ['warranty', projectId, false, 'handover-options', params],
    queryFn: () => fetchHandoverOptions(projectId, params),
    refetchOnMount: 'always',
  });
}

export function useWarrantyMutation(projectId, mutationFn) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => Promise.all([
      client.invalidateQueries({ queryKey: ['warranty', projectId] }),
      client.invalidateQueries({ queryKey: ['tasks'] }),
      client.invalidateQueries({ queryKey: ['projects', projectId] }),
    ]),
    onError: (error) => {
      if (error.response?.status === 409) client.invalidateQueries({ queryKey: ['warranty', projectId] });
    },
  });
}
