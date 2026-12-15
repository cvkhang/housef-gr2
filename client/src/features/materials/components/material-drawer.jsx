
import { useState } from 'react';
import ApprovalTimeline from '../../../components/ui/ApprovalTimeline';
import Button from '../../../components/ui/Button';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import Drawer from '../../../components/ui/Drawer';
import MoneyInput from '../../../components/ui/MoneyInput';
import Pagination from '../../../components/ui/Pagination';
import { SkeletonText } from '../../../components/ui/Skeleton';
import StatusBadge from '../../../components/ui/StatusBadge';
import Textarea from '../../../components/ui/Textarea';
import { MATERIAL_REQUEST_STATUS } from '../../../lib/constants';
import { formatDateVN, formatMoney, formatNumber } from '../../../lib/format';
import { reviewMaterial } from '../api/material-api';
import { useMaterial, useMaterialMutation } from '../hooks/use-materials';

const timelineActions = {
  CREATE: { action: 'gửi đề xuất', tone: 'info' },
  APPROVE: { action: 'duyệt đề xuất', tone: 'success' },
  REJECT: { action: 'từ chối đề xuất', tone: 'danger' },
  UPDATE_COST: { action: 'điều chỉnh chi phí', tone: 'info' },
};

export function MaterialStatus({ status }) {
  const { label, tone } = MATERIAL_REQUEST_STATUS[status];
  return <StatusBadge tone={tone}>{label}</StatusBadge>;
}

export default function MaterialDrawer({ projectId, id, onClose }) {
  const [page, setPage] = useState(1);
  const [action, setAction] = useState(null);
  const query = useMaterial(projectId, id, { page, limit: 20 });
  const request = query.data?.request;
  const review = useMaterialMutation(projectId, ({ action: nextAction, ...fields }) => reviewMaterial(projectId, id, nextAction, fields));
  const canReview = query.data?.permissions.canReview;
  const pending = canReview && request?.status === 'PENDING';
  const approved = canReview && request?.status === 'APPROVED';
  const details = request && [
    ['Hạng mục', request.item?.name], ['Người đề xuất', request.requester?.fullName],
    ['Quy cách', request.specification], ['Số lượng', formatNumber(request.quantity) + ' ' + request.unit],
    ['Ngày cần', formatDateVN(request.neededOn)],
    ...(request.amount != null ? [['Chi phí vật tư', formatMoney(request.amount)]] : []),
  ];

  const done = () => setAction(null);
  const onError = (error) => { if (error.response?.status === 409) done(); };
  if ((action === 'approve' && pending) || (action === 'cost' && approved)) {
    return <MaterialCostForm request={request} action={action} mutation={review} onClose={done} onError={onError} />;
  }

  return (
    <>
      <Drawer open onClose={onClose} title={request?.name ?? 'Đề xuất vật tư'}
        status={request && <MaterialStatus status={request.status} />}
        footer={pending ? (
          <>
            <Button variant="secondary" onClick={() => setAction('reject')}>Từ chối</Button>
            <Button onClick={() => setAction('approve')}>Duyệt đề xuất</Button>
          </>
        ) : approved ? <Button onClick={() => setAction('cost')}>Điều chỉnh chi phí</Button> : null}>
        {query.isPending ? <SkeletonText lines={4} /> : query.isError ? (
          <Button variant="secondary" onClick={() => query.refetch()}>Thử tải lại phiếu</Button>
        ) : (
          <div className="space-y-4">
            <dl className="grid grid-cols-2 gap-3">
              {details.filter(([, value]) => value).map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="text-sm text-text-secondary">{label}</dt>
                  <dd className="wrap-break-word tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
            {request.note && <p className="wrap-break-word whitespace-pre-wrap">{request.note}</p>}
            {request.fileUrl && (
              <a href={request.fileUrl} target="_blank" rel="noreferrer" aria-label="Mở ảnh vật tư">
                <img src={request.fileUrl} alt="Ảnh vật tư đính kèm" className="max-h-56 rounded-md object-contain" />
              </a>
            )}
            <ApprovalTimeline title="Lịch sử đề xuất" items={query.data.history.map((event) => ({
              ...event, ...timelineActions[event.action],
              note: [
                event.amount != null && (event.previousAmount != null
                  ? formatMoney(event.previousAmount) + ' → ' + formatMoney(event.amount) : formatMoney(event.amount)),
                event.note,
              ].filter(Boolean).join('\n'),
            }))} />
            <Pagination page={page} totalPages={query.data.historyPages} total={query.data.historyTotal} onChange={setPage} />
          </div>
        )}
      </Drawer>
      {action === 'reject' && pending && (
        <ConfirmDialog open title="Từ chối đề xuất vật tư?" description="Người đề xuất sẽ thấy lý do trên phiếu."
          tone="danger" confirmLabel="Từ chối đề xuất" requireReason reasonPlaceholder="Ví dụ: Công trường đã có đủ vật tư…"
          loading={review.isPending} onClose={done}
          onConfirm={(note) => review.mutate({ action, note, revision: request.revision }, { onSuccess: done, onError })} />
      )}
    </>
  );
}

function MaterialCostForm({ request, action, mutation, onClose, onError }) {
  const editing = action === 'cost';
  const [amount, setAmount] = useState(editing ? Number(request.amount) : null);
  const [note, setNote] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [revision] = useState(request.revision);
  const valid = Number.isSafeInteger(amount) && amount >= 0 && amount <= 999999999999999
    && (!editing || (note.trim() && amount !== Number(request.amount)));
  const title = editing ? 'Điều chỉnh chi phí' : 'Duyệt đề xuất';
  return (
    <>
      <Drawer open onClose={onClose} title={title} description={request.name} dirty={amount !== (editing ? Number(request.amount) : null) || Boolean(note)}
        footer={<Button type="submit" form="material-cost" disabled={!valid} loading={mutation.isPending}>{title}</Button>}>
        <form id="material-cost" className="space-y-4" onSubmit={(event) => {
          event.preventDefault();
          if (valid) setConfirming(true);
        }}>
          <MoneyInput label={editing ? 'Tổng chi phí sau khi mua' : 'Tổng chi phí được duyệt'} required value={amount} onChange={setAmount}
            hint={editing ? 'Chi phí trước điều chỉnh ' + formatMoney(request.amount) : 'Nhập tổng số tiền cho toàn bộ số lượng đề xuất.'} />
          <Textarea label={editing ? 'Lý do điều chỉnh' : 'Ghi chú'} required={editing} maxLength={2000} value={note}
            onChange={(event) => setNote(event.target.value)} />
        </form>
      </Drawer>
      {confirming && (
        <ConfirmDialog open title={title + '?'} description={'Chi phí vật tư của phiếu sẽ là ' + formatMoney(amount) + '.'}
          confirmLabel={editing ? 'Cập nhật chi phí' : 'Duyệt đề xuất'} loading={mutation.isPending} onClose={() => setConfirming(false)}
          onConfirm={() => mutation.mutate({ action, amount, note, revision }, { onSuccess: onClose, onError })} />
      )}
    </>
  );
}
