import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  cancelChangeOrder,
  createChangeOrder,
  decideChangeOrder,
  downloadChangeOrderPdf,
  fetchChangeOrder,
  fetchChangeOrders,
  submitChangeOrder,
  updateChangeOrder,
} from '../api/changeOrderApi';

export const useChangeOrders = (contractId, page) =>
  useQuery({
    queryKey: ['change-orders', 'contract', contractId, { page }],
    queryFn: () => fetchChangeOrders(contractId, { page, limit: 20 }),
    enabled: Boolean(contractId),
    placeholderData: keepPreviousData,
  });

export const useChangeOrder = (id) =>
  useQuery({
    queryKey: ['change-orders', 'detail', String(id)],
    queryFn: () => fetchChangeOrder(id),
    enabled: Boolean(id),
  });

// Phiếu đổi trạng thái thì danh sách phiếu và hợp đồng (giá trị hiện tại, dự toán) đều phải làm mới.
const useChangeOrderMutation = (mutationFn, successMessage) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['change-orders'] });
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
      toast.success(successMessage);
    },
  });
};

export const useSaveChangeOrder = (contractId) =>
  useChangeOrderMutation(
    ({ id, data }) => (id ? updateChangeOrder(id, data) : createChangeOrder(contractId, data)),
    'Đã lưu phiếu phát sinh',
  );

export const useSubmitChangeOrder = () => useChangeOrderMutation(submitChangeOrder, 'Đã gửi phiếu cho khách duyệt');

export const useCancelChangeOrder = () => useChangeOrderMutation(cancelChangeOrder, 'Đã hủy phiếu phát sinh');

export const useApproveChangeOrder = () =>
  useChangeOrderMutation(({ id, ...payload }) => decideChangeOrder(id, 'approve', payload), 'Đã ghi nhận khách duyệt, giá trị hợp đồng đã cập nhật');

export const useRejectChangeOrder = () =>
  useChangeOrderMutation(({ id, ...payload }) => decideChangeOrder(id, 'reject', payload), 'Đã ghi nhận khách từ chối');

// Tải PDF phiếu do server dựng (pdfmake), lưu thành tệp trên máy người dùng.
export const useDownloadChangeOrderPdf = () =>
  useMutation({
    mutationFn: ({ id }) => downloadChangeOrderPdf(id),
    onSuccess: (blob, { fileName }) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.click();
      URL.revokeObjectURL(url);
    },
  });
