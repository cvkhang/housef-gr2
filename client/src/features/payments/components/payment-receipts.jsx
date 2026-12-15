
import { useState } from 'react';
import Button from '../../../components/ui/Button';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import DateInput from '../../../components/ui/DateInput';
import Drawer from '../../../components/ui/Drawer';
import MoneyInput from '../../../components/ui/MoneyInput';
import Pagination from '../../../components/ui/Pagination';
import { SkeletonText } from '../../../components/ui/Skeleton';
import Textarea from '../../../components/ui/Textarea';
import { formatDateVN, formatMoney } from '../../../lib/format';
import { recordReceipt } from '../api/payment-api';
import { usePaymentMutation, useReceipts } from '../hooks/use-payments';

export default function PaymentReceipts({ projectId, milestone, portal, canManage, onClose }) {
  const [page, setPage] = useState(1);
  const [recording, setRecording] = useState(false);
  const query = useReceipts(projectId, milestone.id, portal, { page, limit: 20 });
  if (recording && canManage) {
    return <ReceiptForm projectId={projectId} milestone={milestone} onClose={() => setRecording(false)} />;
  }
  return (
    <Drawer open onClose={onClose} title={milestone.title}
      description={'Còn phải thu cho đợt này ' + formatMoney(milestone.remainingAmount)}
      footer={canManage && Number(milestone.remainingAmount) > 0 && <Button onClick={() => setRecording(true)}>Ghi nhận khoản thu</Button>}>
      <h3 className="mb-3 font-semibold">{portal ? 'Các lần thanh toán' : 'Các lần thu'}</h3>
      {query.isPending ? <SkeletonText lines={3} /> : query.isError ? (
        <Button variant="secondary" onClick={() => query.refetch()}>Thử tải lại</Button>
      ) : query.data.payments.length === 0 ? (
        <p className="text-sm text-text-secondary">Chưa có khoản thu cho đợt này.</p>
      ) : (
        <ul className="divide-y divide-border">
          {query.data.payments.map((receipt) => (
            <li key={receipt.id} className="py-3">
              <div className="flex justify-between gap-3 tabular-nums">
                <time dateTime={receipt.receivedOn}>{formatDateVN(receipt.receivedOn)}</time>
                <span className="font-medium">{formatMoney(receipt.amount)}</span>
              </div>
              {receipt.receiver && <p className="text-sm text-text-secondary">Người ghi nhận {receipt.receiver.fullName}</p>}
              {receipt.note && <p className="wrap-break-word whitespace-pre-wrap text-sm text-text-secondary">{receipt.note}</p>}
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} totalPages={query.data?.totalPages} total={query.data?.total} onChange={setPage} />
    </Drawer>
  );
}

function ReceiptForm({ projectId, milestone, onClose }) {
  const [requestId] = useState(() => crypto.randomUUID());
  const today = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' }).format();
  const [receivedOn, setReceivedOn] = useState(today);
  const [amount, setAmount] = useState(null);
  const [note, setNote] = useState('');
  const [confirming, setConfirming] = useState(false);
  const record = usePaymentMutation(projectId, (fields) => recordReceipt(projectId, milestone.id, fields));
  const validAmount = Number.isSafeInteger(amount) && amount > 0 && amount <= Number(milestone.remainingAmount);

  return (
    <>
      <Drawer open onClose={onClose} title="Ghi nhận khoản thu" description={milestone.title} dirty={amount !== null || note !== '' || receivedOn !== today}
        footer={<Button type="submit" form="receipt-form" disabled={!receivedOn || !validAmount} loading={record.isPending}>Ghi nhận {amount ? formatMoney(amount) : 'khoản thu'}</Button>}>
        <form id="receipt-form" className="space-y-4" onSubmit={(event) => {
          event.preventDefault();
          if (validAmount && receivedOn) setConfirming(true);
        }}>
          <MoneyInput label="Số tiền đã thu" required value={amount} onChange={setAmount}
            hint={'Đợt này còn ' + formatMoney(milestone.remainingAmount)}
            error={amount !== null && !validAmount ? 'Nhập số tiền lớn hơn 0 và trong số tiền còn lại của đợt.' : null} />
          <DateInput label="Ngày thu" required value={receivedOn} onChange={setReceivedOn} max={today} />
          <Textarea label="Ghi chú nội bộ" maxLength={2000} value={note} onChange={(event) => setNote(event.target.value)} />
        </form>
      </Drawer>
      {confirming && <ConfirmDialog open title="Ghi nhận khoản thu?" description={'Số tiền sẽ được trừ vào công nợ của hợp đồng.'}
        confirmLabel={'Ghi nhận ' + formatMoney(amount)} loading={record.isPending} onClose={() => setConfirming(false)}
        onConfirm={() => record.mutate({ amount, receivedOn, note, requestId }, { onSuccess: onClose })} />}
    </>
  );
}
