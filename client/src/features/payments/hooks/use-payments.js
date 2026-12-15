
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchPayments, fetchReceipts } from '../api/payment-api';

export function usePayments(projectId, portal) {
  return useQuery({
    queryKey: ['payments', projectId, portal, 'summary'],
    queryFn: () => fetchPayments(projectId, portal),
    enabled: Boolean(projectId),
  });
}

export function useReceipts(projectId, id, portal, params) {
  return useQuery({
    queryKey: ['payments', projectId, portal, 'receipts', id, params],
    queryFn: () => fetchReceipts(projectId, id, portal, params),
  });
}

export function usePaymentMutation(projectId, mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['payments', projectId] });
    },
  });
}
