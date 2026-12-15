
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchMaterial, fetchMaterialItems, fetchMaterials } from '../api/material-api';

export function useMaterials(projectId, params) {
  return useQuery({
    queryKey: ['materials', projectId, 'list', params],
    queryFn: () => fetchMaterials(projectId, params),
  });
}

export function useMaterialItems(projectId, params) {
  return useQuery({
    queryKey: ['materials', projectId, 'items', params],
    queryFn: () => fetchMaterialItems(projectId, params),
  });
}

export function useMaterial(projectId, id, params) {
  return useQuery({
    queryKey: ['materials', projectId, 'detail', id, params],
    queryFn: () => fetchMaterial(projectId, id, params),
    staleTime: 5 * 60 * 1000,
  });
}

export function useMaterialMutation(projectId, mutationFn) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => Promise.all([
      client.invalidateQueries({ queryKey: ['materials', projectId] }),
      client.invalidateQueries({ queryKey: ['projects'] }),
      client.invalidateQueries({ queryKey: ['reports', 'projects'] }),
    ]),
    onError: (error) => {
      if (error.response?.status === 409) client.invalidateQueries({ queryKey: ['materials', projectId] });
    },
  });
}
