
import { useState } from 'react';
import Button from '../../../components/ui/Button';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import Drawer from '../../../components/ui/Drawer';
import EmptyState from '../../../components/ui/EmptyState';
import Pagination from '../../../components/ui/Pagination';
import Select from '../../../components/ui/Select';
import { SkeletonText } from '../../../components/ui/Skeleton';
import { formatDateVN } from '../../../lib/format';
import { openWarranty } from '../api/warranty-api';
import { useHandoverOptions, useWarrantyMutation } from '../hooks/use-warranty';

export default function WarrantyHandover({ projectId, onClose }) {
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const query = useHandoverOptions(projectId, { page, limit: 20 });
  const open = useWarrantyMutation(projectId, () => openWarranty(projectId, Number(selected.value)));
  const options = (query.data?.acceptances ?? []).map(({ id, title, confirmedAt }) => ({
    value: String(id), label: title + ' · ' + formatDateVN(confirmedAt),
  }));
  if (selected && !options.some(({ value }) => value === selected.value)) options.unshift(selected);

  return (
    <>
      <Drawer open title="Chọn mốc bàn giao" onClose={onClose}
        footer={<Button disabled={!selected} onClick={() => setConfirming(true)}>Mở bảo hành</Button>}>
        {query.isPending ? <SkeletonText lines={3} /> : query.isError ? (
          <Button variant="secondary" onClick={() => query.refetch()}>Thử tải lại phiếu nghiệm thu</Button>
        ) : query.data.total === 0 ? (
          <EmptyState title="Chưa có phiếu nghiệm thu đã xác nhận"
            description="Khách cần xác nhận phiếu bàn giao trước khi mở bảo hành." />
        ) : (
          <div className="space-y-3">
            <Select label="Phiếu nghiệm thu bàn giao" required placeholder="Chọn phiếu đã xác nhận"
              options={options} value={selected?.value ?? ''}
              onChange={(event) => setSelected(options.find(({ value }) => value === event.target.value))} />
            <Pagination page={page} totalPages={query.data.totalPages} total={query.data.total} onChange={setPage} />
          </div>
        )}
      </Drawer>
      {confirming && (
        <ConfirmDialog open title="Mở bảo hành cho dự án?"
          description={'Khách sẽ gửi được yêu cầu bảo hành theo mốc ' + selected.label + '.'}
          confirmLabel="Mở bảo hành" loading={open.isPending} onClose={() => setConfirming(false)}
          onConfirm={() => open.mutate(undefined, { onSuccess: onClose, onError: (error) => {
            if (error.response?.status === 409) onClose();
          } })} />
      )}
    </>
  );
}
