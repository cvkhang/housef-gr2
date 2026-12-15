
import { useState } from 'react';
import Button from '../../../components/ui/Button';
import DateInput from '../../../components/ui/DateInput';
import Drawer from '../../../components/ui/Drawer';
import Input from '../../../components/ui/Input';
import Pagination from '../../../components/ui/Pagination';
import Select from '../../../components/ui/Select';
import { SkeletonText } from '../../../components/ui/Skeleton';
import { PAYMENT_DUE_TYPE } from '../../../lib/constants';
import { useAcceptances } from '../../acceptances/hooks/use-acceptances';
import { savePlan } from '../api/payment-api';
import { usePaymentMutation } from '../hooks/use-payments';

const dueTypes = Object.entries(PAYMENT_DUE_TYPE).map(([value, label]) => ({ value, label }));
const newMilestone = () => ({
  key: crypto.randomUUID(), title: '', percentage: '', dueType: 'DATE', dueDate: null, acceptanceId: null, isSettlement: false,
});

export default function PaymentPlanForm({ projectId, milestones, onClose }) {
  const [rows, setRows] = useState(() => milestones.length ? milestones.map((row) => ({ ...row, key: row.id })) : [newMilestone()]);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const needsAcceptance = rows.some((row) => row.dueType === 'ACCEPTANCE');
  const acceptances = useAcceptances(projectId, false, { page, limit: 20 }, needsAcceptance);
  const save = usePaymentMutation(projectId, (fields) => savePlan(projectId, fields));

  const update = (key, fields) => {
    setDirty(true);
    setError(null);
    setRows((previous) => previous.map((row) => {
      if (row.key === key) return { ...row, ...fields };
      if (fields.isSettlement) return { ...row, isSettlement: false };
      return row;
    }));
  };

  const submit = (event) => {
    event.preventDefault();
    if (!rows.some(({ isSettlement }) => isSettlement)) {
      setError('Chọn một đợt quyết toán gắn với nghiệm thu bàn giao.');
      return;
    }
    if (rows.some((row) => row.dueType === 'ACCEPTANCE' ? !row.acceptanceId : !row.dueDate)) {
      setError('Điền ngày hoặc phiếu nghiệm thu cho từng đợt.');
      return;
    }
    save.mutate(rows.map(({ title, percentage, dueType, dueDate, acceptanceId, isSettlement }) => ({
      title, percentage: String(percentage), dueType, dueDate, acceptanceId, isSettlement,
    })), { onSuccess: onClose });
  };

  return (
    <Drawer open onClose={onClose} dirty={dirty} size="lg" title="Lịch thanh toán"
      description="Tổng tỷ lệ các đợt phải bằng 100%. Đợt quyết toán nhận phần chênh lệch do phát sinh."
      footer={<Button type="submit" form="payment-plan" loading={save.isPending}>Lưu lịch thanh toán</Button>}>
      <form id="payment-plan" className="space-y-5" onSubmit={submit}>
        {needsAcceptance && (
          <div className="space-y-2">
            {acceptances.isPending ? <SkeletonText lines={2} /> : acceptances.isError ? (
              <Button variant="secondary" onClick={() => acceptances.refetch()}>Thử tải lại phiếu nghiệm thu</Button>
            ) : acceptances.data.total === 0 ? <p className="text-sm text-text-secondary">Lập phiếu nghiệm thu trước để gắn đợt quyết toán.</p> : (
              <Pagination page={page} totalPages={acceptances.data.totalPages} total={acceptances.data.total} onChange={setPage} />
            )}
          </div>
        )}
        {rows.map((row, index) => {
          const options = (acceptances.data?.acceptances ?? []).map(({ id, title }) => ({ value: String(id), label: title }));
          if (row.acceptanceId && !options.some(({ value }) => value === String(row.acceptanceId))) {
            options.unshift({ value: String(row.acceptanceId), label: row.acceptanceTitle ?? 'Phiếu NT-' + row.acceptanceId });
          }
          return (
            <fieldset key={row.key} className="space-y-3 border-b border-border pb-4">
              <legend className="mb-1 font-semibold">Đợt {index + 1}</legend>
              <Input label="Tên đợt" required maxLength={200} value={row.title} onChange={(event) => update(row.key, { title: event.target.value })} />
              <div className="grid gap-3 sm:grid-cols-2">
                <Input label="Tỷ lệ (%)" type="number" required min="0.01" max="100" step="0.01" value={row.percentage}
                  onChange={(event) => update(row.key, { percentage: event.target.value })} />
                <Select label="Điều kiện đến hạn" options={dueTypes} value={row.dueType}
                  onChange={(event) => update(row.key, { dueType: event.target.value, dueDate: null, acceptanceId: null, isSettlement: false })} />
              </div>
              {row.dueType === 'ACCEPTANCE' ? (
                <>
                  <Select label="Phiếu nghiệm thu" required placeholder="Chọn phiếu" options={options} value={row.acceptanceId ?? ''}
                    onChange={(event) => update(row.key, {
                      acceptanceId: Number(event.target.value), acceptanceTitle: event.target.selectedOptions[0].label,
                    })} />
                  <label className="flex min-h-11 items-center gap-3 text-sm">
                    <input type="checkbox" className="size-4 accent-brand" checked={row.isSettlement}
                      onChange={(event) => update(row.key, { isSettlement: event.target.checked })} />
                    Đợt quyết toán sau nghiệm thu bàn giao
                  </label>
                </>
              ) : (
                <DateInput label={row.dueType === 'WARRANTY_END' ? 'Ngày hết hạn bảo hành' : 'Ngày đến hạn'}
                  required value={row.dueDate} onChange={(dueDate) => update(row.key, { dueDate })} />
              )}
              {rows.length > 1 && <Button variant="ghost" onClick={() => {
                setDirty(true);
                setRows((previous) => previous.filter(({ key }) => key !== row.key));
              }}>Bỏ đợt {index + 1}</Button>}
            </fieldset>
          );
        })}
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <Button variant="secondary" disabled={rows.length >= 20} onClick={() => {
          setDirty(true);
          setRows((previous) => [...previous, newMilestone()]);
        }}>Thêm đợt thanh toán</Button>
      </form>
    </Drawer>
  );
}
