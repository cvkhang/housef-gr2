
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import EmptyState from '../../../components/ui/EmptyState';
import { SkeletonText } from '../../../components/ui/Skeleton';
import { decideAcceptance } from '../../acceptances/api/acceptance-api';
import { AcceptanceBadge, AcceptanceDetails, AcceptancePdfButton } from '../../acceptances/components/acceptance-details';
import { useAcceptance, useAcceptanceMutation } from '../../acceptances/hooks/use-acceptances';

export default function PortalAcceptance() {
  const { projectId, acceptanceId } = useParams();
  const [dialog, setDialog] = useState(null);
  const query = useAcceptance(projectId, acceptanceId, true);
  const decision = useAcceptanceMutation(projectId, (fields) => decideAcceptance(projectId, acceptanceId, fields));
  const record = query.data;
  if (query.isPending) return <SkeletonText lines={5} />;
  if (query.isError) return <EmptyState title="Không mở được phiếu nghiệm thu"
    action={<Button variant="secondary" onClick={() => query.refetch()}>Thử lại</Button>} />;

  const isConfirming = dialog === 'confirm';
  return (
    <div className="space-y-4">
      <Link className="inline-flex min-h-11 items-center text-brand-text hover:underline" to={'/portal/p/' + projectId + '/approvals'}>Cần duyệt</Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-semibold md:text-2xl">{record.title}</h1>
        <AcceptanceBadge status={record.status} />
      </div>
      <Card><AcceptanceDetails record={record} /></Card>
      {record.status === 'CONFIRMED' && <AcceptancePdfButton projectId={projectId} id={acceptanceId} portal />}
      {record.status === 'PENDING_CUSTOMER' && (
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button onClick={() => setDialog('confirm')}>Xác nhận nghiệm thu</Button>
          <Button variant="secondary" onClick={() => setDialog('changes')}>Yêu cầu xử lý lại</Button>
        </div>
      )}
      {dialog && <ConfirmDialog open title={isConfirming ? 'Xác nhận nghiệm thu?' : 'Yêu cầu xử lý lại?'}
        description={isConfirming ? 'Bạn xác nhận các công việc trong phiếu đã được nghiệm thu. Đợt thanh toán liên quan có thể đến hạn.' : 'HouseF sẽ xem ý kiến của bạn và gửi lại phiếu sau khi xử lý.'}
        confirmLabel={isConfirming ? 'Xác nhận nghiệm thu' : 'Gửi yêu cầu xử lý lại'}
        requireReason={!isConfirming} reasonPlaceholder="Ví dụ: Kiểm tra lại đèn ở khu vực bếp…"
        loading={decision.isPending} onClose={() => setDialog(null)}
        onConfirm={(note) => decision.mutate({ confirmed: isConfirming, round: record.round, note }, {
          onSuccess: () => setDialog(null),
          onError: (error) => { if (error.response?.status === 409) setDialog(null); },
        })} />}
    </div>
  );
}
