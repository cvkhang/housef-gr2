import { useState } from 'react';
import { Download, Link2, Paperclip } from 'lucide-react';
import toast from 'react-hot-toast';
import ApprovalTimeline from '../../../components/ui/ApprovalTimeline';
import Button from '../../../components/ui/Button';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import Drawer from '../../../components/ui/Drawer';
import Field from '../../../components/ui/Field';
import Skeleton from '../../../components/ui/Skeleton';
import StatusBadge from '../../../components/ui/StatusBadge';
import Table from '../../../components/ui/Table';
import { CHANGE_ORDER_STATUS_LABELS, CHANGE_ORDER_STATUS_TONES } from '../../../lib/constants';
import { formatDateTimeVN, formatMoney, formatNumber } from '../../../lib/format';
import {
  useApproveChangeOrder,
  useCancelChangeOrder,
  useChangeOrder,
  useDownloadChangeOrderPdf,
  useRejectChangeOrder,
  useSubmitChangeOrder,
} from '../hooks/useChangeOrders';
import ChangeOrderForm from './ChangeOrderForm';

const HISTORY_ACTIONS = {
  CREATE: { text: 'lập phiếu', tone: 'neutral' },
  UPDATE: { text: 'sửa phiếu', tone: 'neutral' },
  SUBMIT: { text: 'gửi khách duyệt', tone: 'info' },
  APPROVE: { text: 'ghi nhận khách duyệt (thay khách)', customerText: 'duyệt phiếu trên cổng khách hàng', tone: 'success' },
  REJECT: { text: 'ghi nhận khách từ chối (thay khách)', customerText: 'từ chối phiếu trên cổng khách hàng', tone: 'danger' },
  CANCEL: { text: 'hủy phiếu', tone: 'neutral' },
};

const toTimeline = (history) =>
  history.map((h) => ({
    id: h.id,
    actor: h.user?.fullName ?? 'Hệ thống',
    // details chỉ có với người xem được tiền; không có thì hiện câu ghi nhận thay khách như cũ.
    action:
      (h.details?.via === 'CUSTOMER' ? HISTORY_ACTIONS[h.action]?.customerText : HISTORY_ACTIONS[h.action]?.text) ?? h.action,
    tone: HISTORY_ACTIONS[h.action]?.tone,
    at: h.createdAt,
    note: h.details?.note ?? undefined,
  }));

function EvidenceInput({ onChange }) {
  return (
    <Field label="Ảnh hoặc bản scan làm bằng chứng" hint="Không bắt buộc. Ảnh chụp tin nhắn Zalo, biên bản có chữ ký… (JPG, PNG, WEBP, PDF).">
      {({ id, describedBy }) => (
        <input
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          aria-describedby={describedBy}
          onChange={(e) => onChange(e.target.files?.[0] ?? null)}
          className="text-sm text-text-secondary file:mr-3 file:h-9 file:cursor-pointer file:rounded-md file:border file:border-border-strong file:bg-surface file:px-3 file:text-sm file:font-medium file:text-text hover:file:bg-subtle"
        />
      )}
    </Field>
  );
}

// QĐ-23: không gửi email; quản lý dán link vào Zalo cho khách, khách mở là tới thẳng phiếu trên cổng.
async function copyPortalLink(projectId, order) {
  const url = `${window.location.origin}/portal/p/${projectId}/change-orders/${order.id}`;
  try {
    await navigator.clipboard.writeText(`Anh/chị xem và duyệt phiếu phát sinh ${order.code} tại: ${url}`);
    toast.success('Đã sao chép link, dán vào Zalo gửi khách');
  } catch {
    toast.error('Trình duyệt không cho sao chép. Link: ' + url);
  }
}

// Chi tiết phiếu phát sinh và các thao tác theo trạng thái. Quyền lấy từ hợp đồng (đã tính ở server).
export default function ChangeOrderDrawer({ orderId, onClose, contract }) {
  const { permissions } = contract;
  const showMoney = permissions.canViewFinance;
  const query = useChangeOrder(orderId);
  const order = query.data;

  const [editOpen, setEditOpen] = useState(false);
  const [dialog, setDialog] = useState(null);
  const [evidence, setEvidence] = useState(null);

  const submit = useSubmitChangeOrder();
  const cancel = useCancelChangeOrder();
  const approve = useApproveChangeOrder();
  const reject = useRejectChangeOrder();
  const pdf = useDownloadChangeOrderPdf();

  const closeDialog = () => {
    setDialog(null);
    setEvidence(null);
  };

  const isDraft = order?.status === 'DRAFT';
  const isPending = order?.status === 'PENDING_CUSTOMER';
  const canAct = permissions.canManage && (isDraft || isPending);

  const columns = [
    {
      key: 'name',
      header: 'Hạng mục',
      render: (i) => (
        <div className="py-2">
          <p className="text-text">{i.name}</p>
          <p className="text-xs text-text-secondary">{i.boqItemId ? 'Điều chỉnh hạng mục có sẵn' : 'Hạng mục mới'}</p>
        </div>
      ),
    },
    { key: 'unit', header: 'ĐVT', width: 'w-14' },
    { key: 'quantity', header: 'K.lượng', width: 'w-20', numeric: true, render: (i) => formatNumber(i.quantity) },
    ...(showMoney
      ? [
          { key: 'unitPrice', header: 'Đơn giá', width: 'w-28', numeric: true, render: (i) => formatNumber(i.unitPrice) },
          { key: 'amount', header: 'Thành tiền', width: 'w-32', numeric: true, render: (i) => formatNumber(i.amount) },
        ]
      : []),
  ];

  const footer = order && canAct && (
    <>
      <Button variant="secondary" onClick={() => setDialog('cancel')}>
        Hủy phiếu
      </Button>
      {isDraft && (
        <Button variant="secondary" onClick={() => setEditOpen(true)}>
          Sửa phiếu
        </Button>
      )}
      {isDraft && <Button onClick={() => setDialog('submit')}>Gửi khách duyệt</Button>}
      {isPending && (
        <Button variant="secondary" onClick={() => setDialog('reject')}>
          Ghi nhận khách từ chối
        </Button>
      )}
      {isPending && <Button onClick={() => setDialog('approve')}>Ghi nhận khách duyệt {showMoney && formatMoney(order.totalAmount)}</Button>}
    </>
  );

  return (
    <>
      <Drawer
        open={Boolean(orderId)}
        onClose={onClose}
        size="lg"
        title={order ? `Phiếu ${order.code}: ${order.title}` : 'Phiếu phát sinh'}
        description={`Hợp đồng ${contract.code}`}
        status={order && <StatusBadge tone={CHANGE_ORDER_STATUS_TONES[order.status]}>{CHANGE_ORDER_STATUS_LABELS[order.status]}</StatusBadge>}
        footer={footer || undefined}
      >
        {query.isLoading || !order ? (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap gap-2">
              {showMoney && (
                <Button
                  variant="secondary"
                  size="sm"
                  icon={Download}
                  loading={pdf.isPending}
                  onClick={() => pdf.mutate({ id: order.id, fileName: `phieu-phat-sinh-${order.code}.pdf` })}
                >
                  Tải phiếu PDF
                </Button>
              )}
              {isPending && permissions.canManage && (
                <Button variant="secondary" size="sm" icon={Link2} onClick={() => copyPortalLink(contract.projectId, order)}>
                  Sao chép link cho khách
                </Button>
              )}
            </div>
            {order.reason && (
              <section>
                <h3 className="mb-1 text-sm font-semibold text-text">Lý do phát sinh</h3>
                <p className="text-sm whitespace-pre-wrap text-text-secondary">{order.reason}</p>
              </section>
            )}

            <section className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold text-text">Các dòng phát sinh</h3>
              <Table
                caption={`Dòng phát sinh của phiếu ${order.code}`}
                columns={columns}
                data={order.items}
                footer={showMoney ? { name: 'Tổng phiếu', amount: formatNumber(order.totalAmount) } : undefined}
                mobileItem={(i) => (
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-text">{i.name}</p>
                      <p className="text-sm text-text-secondary tabular-nums">
                        {formatNumber(i.quantity)} {i.unit}
                        {showMoney && ` × ${formatNumber(i.unitPrice)}`}
                      </p>
                    </div>
                    {showMoney && <p className="shrink-0 font-medium text-text tabular-nums">{formatNumber(i.amount)}</p>}
                  </div>
                )}
              />
              <p className="text-xs text-text-secondary">
                Khối lượng âm là cắt giảm so với dự toán{showMoney && ', thành tiền âm sẽ trừ vào giá trị hợp đồng'}.
              </p>
            </section>

            {order.decidedAt && (
              <section className="rounded-md border border-border p-4">
                <h3 className="text-sm font-semibold text-text">Quyết định của khách</h3>
                <p className="mt-1 text-sm text-text-secondary">
                  {order.decisionVia === 'ON_BEHALF' ? 'Quản lý dự án ghi nhận thay khách' : 'Khách tự xác nhận trên cổng khách hàng'} lúc{' '}
                  {formatDateTimeVN(order.decidedAt)}
                </p>
                {order.decisionNote && <p className="mt-2 text-sm whitespace-pre-wrap text-text">{order.decisionNote}</p>}
                {order.decisionEvidenceUrl && (
                  <a
                    href={order.decisionEvidenceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-sm text-brand-text underline underline-offset-2 hover:no-underline"
                  >
                    <Paperclip size={16} strokeWidth={1.75} aria-hidden="true" />
                    Xem bằng chứng đính kèm
                  </a>
                )}
              </section>
            )}

            <ApprovalTimeline items={toTimeline(order.history)} />
          </div>
        )}
      </Drawer>

      {order && isDraft && (
        <ChangeOrderForm isOpen={editOpen} onClose={() => setEditOpen(false)} contractId={contract.id} boqItems={contract.items} order={order} />
      )}

      <ConfirmDialog
        open={dialog === 'submit'}
        onClose={closeDialog}
        onConfirm={() => submit.mutate(order.id, { onSuccess: closeDialog })}
        loading={submit.isPending}
        title={`Gửi phiếu ${order?.code ?? ''} cho khách duyệt?`}
        description="Sau khi gửi, phiếu không sửa được nữa. Nếu cần sửa, hủy phiếu này và lập phiếu mới."
        confirmLabel="Gửi khách duyệt"
      />

      <ConfirmDialog
        open={dialog === 'cancel'}
        onClose={closeDialog}
        onConfirm={() => cancel.mutate(order.id, { onSuccess: closeDialog })}
        loading={cancel.isPending}
        tone="danger"
        title={`Hủy phiếu ${order?.code ?? ''}?`}
        description="Phiếu bị hủy vẫn giữ trong lịch sử nhưng không còn tác dụng với hợp đồng."
        confirmLabel="Hủy phiếu"
      />

      <ConfirmDialog
        open={dialog === 'approve'}
        onClose={closeDialog}
        onConfirm={(note) => approve.mutate({ id: order.id, note, file: evidence }, { onSuccess: closeDialog })}
        loading={approve.isPending}
        requireReason
        reasonLabel="Khách đồng ý bằng cách nào"
        reasonPlaceholder="Ví dụ: Khách nhắn Zalo đồng ý lúc 9h ngày 14/12, đã ký giấy tại công trình…"
        title={`Ghi nhận khách duyệt phiếu ${order?.code ?? ''}?`}
        description={
          showMoney && order
            ? `Giá trị hợp đồng sẽ cộng thêm ${formatMoney(order.totalAmount)} và các dòng phát sinh được thêm vào dự toán. Không hoàn tác được.`
            : 'Các dòng phát sinh được thêm vào dự toán. Không hoàn tác được.'
        }
        confirmLabel="Ghi nhận khách duyệt"
      >
        <EvidenceInput onChange={setEvidence} />
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog === 'reject'}
        onClose={closeDialog}
        onConfirm={(note) => reject.mutate({ id: order.id, note, file: evidence }, { onSuccess: closeDialog })}
        loading={reject.isPending}
        tone="danger"
        requireReason
        reasonLabel="Khách từ chối bằng cách nào, vì sao"
        reasonPlaceholder="Ví dụ: Khách gọi điện báo không làm thêm tủ, thấy đơn giá cao…"
        title={`Ghi nhận khách từ chối phiếu ${order?.code ?? ''}?`}
        description="Phiếu chuyển sang Từ chối, hợp đồng giữ nguyên giá trị."
        confirmLabel="Ghi nhận khách từ chối"
      >
        <EvidenceInput onChange={setEvidence} />
      </ConfirmDialog>
    </>
  );
}
