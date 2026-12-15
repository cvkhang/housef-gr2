
import { useMutation } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import ApprovalTimeline from '../../../components/ui/ApprovalTimeline';
import Button from '../../../components/ui/Button';
import StatusBadge from '../../../components/ui/StatusBadge';
import { ACCEPTANCE_STATUS } from '../../../lib/constants';
import { saveBlob } from '../../../lib/utils';
import { fetchAcceptancePdf } from '../api/acceptance-api';

export function AcceptanceBadge({ status }) {
  const { label, tone } = ACCEPTANCE_STATUS[status];
  return <StatusBadge tone={tone}>{label}</StatusBadge>;
}

export function AcceptancePdfButton({ projectId, id, portal }) {
  const pdf = useMutation({
    mutationFn: () => fetchAcceptancePdf(projectId, id, portal),
    onSuccess: (blob) => saveBlob(blob, 'bien-ban-nghiem-thu-NT-' + id + '.pdf'),
  });
  return <Button variant="secondary" icon={Download} loading={pdf.isPending} onClick={() => pdf.mutate()}>Tải biên bản PDF</Button>;
}

export function AcceptanceDetails({ record }) {
  return (
    <div className="space-y-5">
      {record.description && <p className="wrap-break-word whitespace-pre-wrap">{record.description}</p>}
      <section>
        <h3 className="font-semibold">Công việc nghiệm thu</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {record.tasks.map(({ id, title }) => <li key={id} className="wrap-break-word">{title}</li>)}
        </ul>
      </section>
      <ApprovalTimeline title="Lịch sử nghiệm thu" items={record.history.map((event) => ({
        id: event.round + '-' + event.status,
        actor: event.customer ?? (event.status === 'PENDING_CUSTOMER' ? 'HouseF' : 'Khách hàng'),
        action: ACCEPTANCE_STATUS[event.status].action + ' · lần ' + event.round,
        tone: ACCEPTANCE_STATUS[event.status].tone, at: event.at, note: event.note,
      }))} />
    </div>
  );
}
