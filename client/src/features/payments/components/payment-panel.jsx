
import { useState } from 'react';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import EmptyState from '../../../components/ui/EmptyState';
import { SkeletonText } from '../../../components/ui/Skeleton';
import StatusBadge from '../../../components/ui/StatusBadge';
import { PAYMENT_DUE_TYPE, PAYMENT_STATUS } from '../../../lib/constants';
import { formatDateVN, formatMoney } from '../../../lib/format';
import useSearchParamState from '../../../lib/use-search-param-state';
import { usePayments } from '../hooks/use-payments';
import PaymentPlanForm from './payment-plan-form';
import PaymentReceipts from './payment-receipts';

const summaryFields = [
  ['currentValue', 'Giá trị hợp đồng'], ['totalPaid', 'Đã thu'], ['remaining', 'Còn phải thu'], ['dueUnpaid', 'Đến hạn chưa thu'],
];

export function PaymentSummary({ summary }) {
  return (
    <Card>
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {summaryFields.map(([field, label]) => (
          <div key={field}>
            <dt className="text-sm text-text-secondary">{label}</dt>
            <dd className="font-semibold tabular-nums">{formatMoney(summary[field])}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

export default function PaymentPanel({ projectId, portal = false, canManage = false }) {
  const [editing, setEditing] = useState(false);
  const [selectedId, setSelectedId] = useSearchParamState('payment');
  const query = usePayments(projectId, portal);
  if (query.isPending) return <SkeletonText lines={5} />;
  if (query.isError) return <EmptyState title="Chưa tải được lịch thanh toán"
    action={<Button variant="secondary" onClick={() => query.refetch()}>Thử lại</Button>} />;

  const { signed, summary, milestones, canEditPlan } = query.data;
  const selected = milestones.find(({ id }) => String(id) === selectedId);
  const canEdit = canManage && canEditPlan;
  if (!signed) return <EmptyState title="Chưa có lịch thanh toán" description="Lịch thanh toán được lập sau khi hợp đồng đã ký." />;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Đợt thanh toán</h2>
        {canEdit && milestones.length > 0 && <Button variant="secondary" onClick={() => setEditing(true)}>Sửa lịch thanh toán</Button>}
      </div>
      <PaymentSummary summary={summary} />
      {milestones.length === 0 ? (
        <EmptyState title="Chưa có đợt thanh toán"
          action={canEdit && <Button variant="secondary" onClick={() => setEditing(true)}>Lập lịch thanh toán</Button>} />
      ) : (
        <Card padded={false}>
          <ul className="divide-y divide-border">
            {milestones.map((item) => {
              const { label, tone } = PAYMENT_STATUS[item.status];
              return (
                <li key={item.id} className="grid gap-1 px-4 py-3 sm:grid-cols-2 sm:items-center">
                  <div className="min-w-0">
                    <Button variant="ghost" className="max-w-full" title={item.title} onClick={() => setSelectedId(String(item.id))}>
                      <span className="truncate">{item.title}</span>
                    </Button>
                    <p className="wrap-break-word text-sm text-text-secondary">
                      {item.effectiveDueDate ? formatDateVN(item.effectiveDueDate) : PAYMENT_DUE_TYPE[item.dueType]}
                      {item.acceptanceTitle && ' · ' + item.acceptanceTitle}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 tabular-nums sm:justify-end">
                    <p className="text-sm">{formatMoney(item.paidAmount)} / {formatMoney(item.amount)}</p>
                    <StatusBadge tone={tone}>{label}</StatusBadge>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
      {editing && canEdit && <PaymentPlanForm projectId={projectId} milestones={milestones} onClose={() => setEditing(false)} />}
      {selected && <PaymentReceipts key={selected.id} projectId={projectId} milestone={selected} portal={portal}
        canManage={canManage} onClose={() => setSelectedId(null)} />}
    </section>
  );
}
