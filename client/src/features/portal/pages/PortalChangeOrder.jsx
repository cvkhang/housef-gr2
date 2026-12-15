import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, FileCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import EmptyState from '../../../components/ui/EmptyState';
import { SkeletonText } from '../../../components/ui/Skeleton';
import StatusBadge from '../../../components/ui/StatusBadge';
import { formatDateTimeVN, formatMoney, formatNumber } from '../../../lib/format';
import { useDecidePortalChangeOrder, useDownloadPortalChangeOrderPdf, usePortalChangeOrder } from '../hooks/usePortal';
import { PORTAL_CHANGE_ORDER_STATUS } from '../portal-labels';

// Cộng tiền bằng số nguyên đồng (tiền không có phần lẻ) để không sai do số thực.
const addMoney = (a, b) => (BigInt(a) + BigInt(b)).toString();

export default function PortalChangeOrder() {
  const { projectId, orderId } = useParams();
  const { data: order, isLoading, isError } = usePortalChangeOrder(orderId);
  const decide = useDecidePortalChangeOrder();
  const pdf = useDownloadPortalChangeOrderPdf();
  const [dialog, setDialog] = useState(null);

  const back = (
    <Link to={`/portal/p/${projectId}/approvals`} className="flex min-h-11 items-center gap-1 self-start text-sm text-text-secondary hover:text-text md:min-h-0">
      <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
      Cần duyệt
    </Link>
  );

  if (isLoading) return <SkeletonText lines={6} />;
  if (isError || !order) {
    return (
      <div className="flex flex-col gap-4">
        {back}
        <EmptyState icon={FileCheck} title="Không mở được phiếu" description="Phiếu không tồn tại hoặc không thuộc dự án của bạn." />
      </div>
    );
  }

  const status = PORTAL_CHANGE_ORDER_STATUS[order.status];
  const pending = order.status === 'PENDING_CUSTOMER';
  const newValue = addMoney(order.contract.currentValue, order.totalAmount);

  const runDecision = (note) => {
    const approved = dialog === 'approve';
    decide.mutate(
      { id: order.id, approved, note },
      {
        onSuccess: () => {
          setDialog(null);
          toast.success(approved ? `Đã duyệt phiếu ${order.code}` : `Đã từ chối phiếu ${order.code}, HouseF sẽ liên hệ lại`);
        },
      },
    );
  };

  return (
    <div className="flex flex-col gap-4 pb-20 md:pb-0">
      {back}
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-semibold text-text md:text-2xl">
            Phiếu phát sinh {order.code}
          </h1>
          <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
        </div>
        <p className="mt-1 text-text">{order.title}</p>
        <p className="text-sm text-text-secondary">Hợp đồng {order.contract.code} · gửi lúc {formatDateTimeVN(order.submittedAt)}</p>
      </div>

      {order.reason && (
        <Card>
          <h2 className="text-lg font-semibold text-text">Vì sao có phát sinh</h2>
          <p className="mt-2 whitespace-pre-wrap">{order.reason}</p>
        </Card>
      )}

      <Card padded={false}>
        <h2 className="px-4 pt-4 text-lg font-semibold text-text md:px-6">Nội dung phát sinh</h2>
        <ul className="mt-2 divide-y divide-border">
          {order.items.map((i) => (
            <li key={i.id} className="flex items-start justify-between gap-4 px-4 py-3 md:px-6">
              <div className="min-w-0">
                <p>{i.name}</p>
                <p className="text-sm text-text-secondary tabular-nums">
                  {formatNumber(i.quantity)} {i.unit} × {formatMoney(i.unitPrice)}
                  {Number(i.quantity) < 0 && ' (bớt so với hợp đồng)'}
                </p>
              </div>
              <p className="shrink-0 font-medium tabular-nums">{formatMoney(i.amount)}</p>
            </li>
          ))}
        </ul>
        <div className="flex justify-between gap-4 border-t border-border px-4 py-3 md:px-6">
          <p className="font-semibold">Tổng phiếu</p>
          <p className="font-semibold tabular-nums">{formatMoney(order.totalAmount)}</p>
        </div>
      </Card>

      {order.decidedAt ? (
        <Card>
          <h2 className="text-lg font-semibold text-text">{order.status === 'APPROVED' ? 'Đã duyệt' : 'Đã từ chối'}</h2>
          <p className="mt-1 text-text-secondary">
            {order.decisionVia === 'CUSTOMER' ? 'Bạn xác nhận trên trang này' : 'HouseF ghi nhận theo trao đổi với bạn'} lúc{' '}
            {formatDateTimeVN(order.decidedAt)}.
          </p>
          {order.decisionNote && <p className="mt-2 whitespace-pre-wrap">{order.decisionNote}</p>}
        </Card>
      ) : (
        <Card>
          <p className="text-text-secondary">
            Nếu bạn duyệt, giá trị hợp đồng đổi từ{' '}
            <span className="font-medium text-text tabular-nums">{formatMoney(order.contract.currentValue)}</span> thành{' '}
            <span className="font-medium text-text tabular-nums">{formatMoney(newValue)}</span>.
          </p>
        </Card>
      )}

      <div>
        <Button
          variant="secondary"
          icon={Download}
          loading={pdf.isPending}
          onClick={() => pdf.mutate({ id: order.id, fileName: `phieu-phat-sinh-${order.code}.pdf` })}
        >
          Tải phiếu PDF
        </Button>
      </div>

      {pending && (
        // Điện thoại: hành động chính dính cuối màn hình, phía trên thanh điều hướng (DESIGN.md mục 5.3).
        <div className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-20 flex gap-2 border-t border-border bg-surface p-3 md:static md:border-0 md:bg-transparent md:p-0">
          <Button variant="secondary" onClick={() => setDialog('reject')} className="flex-1 md:flex-none">
            Từ chối
          </Button>
          <Button onClick={() => setDialog('approve')} className="flex-2 md:flex-none">
            Duyệt phát sinh {formatMoney(order.totalAmount)}
          </Button>
        </div>
      )}

      <ConfirmDialog
        open={dialog !== null}
        onClose={() => setDialog(null)}
        onConfirm={runDecision}
        loading={decide.isPending}
        tone={dialog === 'reject' ? 'danger' : 'primary'}
        requireReason={dialog === 'reject'}
        reasonLabel="Lý do từ chối"
        reasonPlaceholder="Ví dụ: Đơn giá tủ cao hơn báo giá miệng, nhờ xem lại…"
        title={dialog === 'reject' ? `Từ chối phiếu ${order.code}?` : `Duyệt phiếu ${order.code}?`}
        description={
          dialog === 'reject'
            ? 'HouseF sẽ xem lý do và liên hệ lại với bạn. Giá trị hợp đồng giữ nguyên.'
            : `Giá trị hợp đồng sẽ thành ${formatMoney(newValue)}. Sau khi duyệt không đổi lại được trên trang này.`
        }
        confirmLabel={dialog === 'reject' ? 'Từ chối phiếu' : `Duyệt ${formatMoney(order.totalAmount)}`}
      />
    </div>
  );
}
