import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  addBoqItem,
  createContract,
  deleteBoqItem,
  deleteContract,
  fetchContracts,
  fetchProjectContract,
  signContract,
  updateBoqItem,
  updateContract,
} from '../api/contractApi';

const contractKey = (projectId) => ['contracts', 'project', String(projectId)];

export const useContracts = (params) =>
  useQuery({
    queryKey: ['contracts', 'list', params],
    queryFn: () => fetchContracts(params),
    placeholderData: keepPreviousData,
  });

export const useProjectContract = (projectId) =>
  useQuery({
    queryKey: contractKey(projectId),
    queryFn: () => fetchProjectContract(projectId),
    enabled: Boolean(projectId),
  });

// Mọi thao tác trên hợp đồng/dự toán đều làm mới lại cả hợp đồng (tổng tiền do server tính).
const useContractMutation = (projectId, mutationFn, successMessage) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: contractKey(projectId) });
      queryClient.invalidateQueries({ queryKey: ['acceptances', String(projectId)] });
      queryClient.invalidateQueries({ queryKey: ['payments', String(projectId)] });
      if (successMessage) toast.success(successMessage);
    },
  });
};

export const useCreateContract = (projectId) =>
  useContractMutation(projectId, (data) => createContract(projectId, data), 'Đã lập hợp đồng nháp');

export const useUpdateContract = (projectId) =>
  useContractMutation(projectId, ({ id, data }) => updateContract(id, data), 'Đã lưu hợp đồng');

export const useDeleteContract = (projectId) =>
  useContractMutation(projectId, (id) => deleteContract(id), 'Đã xoá hợp đồng nháp');

export const useSignContract = (projectId) =>
  useContractMutation(projectId, ({ id, signedDate }) => signContract(id, { signedDate }), 'Đã ký hợp đồng, dự toán đã khoá');

export const useSaveBoqItem = (projectId) =>
  useContractMutation(
    projectId,
    ({ contractId, itemId, data }) => (itemId ? updateBoqItem(itemId, data) : addBoqItem(contractId, data)),
    'Đã lưu hạng mục',
  );

export const useDeleteBoqItem = (projectId) =>
  useContractMutation(projectId, (id) => deleteBoqItem(id), 'Đã xoá hạng mục');
