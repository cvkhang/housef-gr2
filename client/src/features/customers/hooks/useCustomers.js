import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  createCustomer,
  createCustomerAccount,
  deleteCustomer,
  fetchCustomer,
  fetchCustomers,
  resetCustomerPassword,
  setCustomerAccountStatus,
  updateCustomer,
} from '../api/customerApi';

export const useCustomers = (filters = {}, options = {}) =>
  useQuery({
    queryKey: ['customers', filters],
    queryFn: () => fetchCustomers(filters),
    placeholderData: keepPreviousData,
    ...options,
  });

export const useCustomer = (id) =>
  useQuery({
    queryKey: ['customers', 'detail', id],
    queryFn: () => fetchCustomer(id),
    enabled: Boolean(id),
  });

export const useCreateCustomer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCustomer,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['customers'] }),
  });
};

export const useUpdateCustomer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => updateCustomer(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      // Tên, SĐT khách hiện trong danh sách và chi tiết dự án.
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Đã lưu thông tin khách hàng');
    },
  });
};

export const useDeleteCustomer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteCustomer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast.success('Đã xoá khách hàng');
    },
  });
};

// Tài khoản cổng khách hàng: chỉ làm mới chi tiết khách đang mở.
const useAccountMutation = (customerId, mutationFn) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['customers', 'detail', customerId] }),
  });
};

export const useCreateCustomerAccount = (customerId) =>
  useAccountMutation(customerId, (email) => createCustomerAccount(customerId, email));

export const useResetCustomerPassword = (customerId) =>
  useAccountMutation(customerId, () => resetCustomerPassword(customerId));

export const useSetCustomerAccountStatus = (customerId) =>
  useAccountMutation(customerId, (status) => setCustomerAccountStatus(customerId, status));
