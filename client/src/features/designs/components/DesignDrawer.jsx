import { useState } from 'react';
import { FileText, Link2, Paperclip, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import ApprovalTimeline from '../../../components/ui/ApprovalTimeline';
import Button from '../../../components/ui/Button';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import Drawer from '../../../components/ui/Drawer';
import EvidenceInput from '../../../components/ui/EvidenceInput';
import Skeleton from '../../../components/ui/Skeleton';
import StatusBadge from '../../../components/ui/StatusBadge';
import { DESIGN_VERSION_STATUS_LABELS, DESIGN_VERSION_STATUS_TONES } from '../../../lib/constants';
import { formatDateTimeVN } from '../../../lib/format';
import { useDecideDesignOnBehalf, useDesign } from '../hooks/useDesigns';
import DesignForm from './DesignForm';

const HISTORY_ACTIONS = {
  CREATE: { text: 'thêm bản vẽ', tone: 'neutral' },
  UPLOAD_VERSION: { text: 'tải phiên bản mới', tone: 'info' },
  APPROVE: { text: 'ghi nhận khách duyệt (thay khách)', customerText: 'duyệt trên cổng khách hàng', tone: 'success' },
  REQUEST_CHANGES: { text: 'ghi nhận khách yêu cầu sửa (thay khách)', customerText: 'yêu cầu sửa trên cổng khách hàng', tone: 'danger' },
};

const toTimeline = (history) =>
  history.map((h) => {
    const a = HISTORY_ACTIONS[h.action];
    const versionNo = h.details?.versionNo;
    return {
      id: h.id,
      actor: h.user?.fullName ?? 'Hệ thống',
      action: `${(h.details?.via === 'CUSTOMER' ? a?.customerText : a?.text) ?? h.action}${versionNo ? ` (v${versionNo})` : ''}`,
      tone: a?.tone,
      at: h.createdAt,
      note: h.details?.note ?? undefined,
    };
  });

const isImage = (type) => type?.startsWith('image/');

// QĐ-23: quản lý dán link vào Zalo, khách mở là tới thẳng bản vẽ trên cổng.
async function copyPortalLink(design) {
  const url = `${window.location.origin}/portal/p/${design.projectId}/designs/${design.id}`;
  try {
    await navigator.clipboard.writeText(`Anh/chị xem và duyệt bản vẽ "${design.title}" tại: ${url}`);
    toast.success('Đã sao chép link, dán vào Zalo gửi khách');
  } catch {
    toast.error('Trình duyệt không cho sao chép. Link: ' + url);
  }
}

export default function DesignDrawer({ designId, onClose }) {
  const { data: design, isLoading } = useDesign(designId);
  const decide = useDecideDesignOnBehalf();
  const [versionOpen, setVersionOpen] = useState(false);
  const [dialog, setDialog] = useState(null);
  const [evidence, setEvidence] = useState(null);

  const latest = design?.versions[0];
  const pending = latest?.status === 'PENDING_CUSTOMER';
  const permissions = design?.permissions ?? {};

  const closeDialog = () => {
    setDialog(null);
    setEvidence(null);
  };

  const runDecision = (note) =>
    decide.mutate(
      { versionId: latest.id, approved: dialog === 'approve', note, file: evidence },
      {
        onSuccess: () => {
          toast.success(dialog === 'approve' ? 'Đã ghi nhận khách duyệt' : 'Đã ghi nhận khách yêu cầu sửa');
          closeDialog();
        },
      },
    );

  const footer = design && (permissions.canUpload || (pending && permissions.canDecide)) && (
    <>
      {permissions.canUpload && (
        <Button variant="secondary" icon={Upload} onClick={() => setVersionOpen(true)}>
          Tải phiên bản mới
        </Button>
      )}
      {pending && permissions.canDecide && (
        <>
          <Button variant="secondary" onClick={() => setDialog('changes')}>
            Ghi nhận khách yêu cầu sửa
          </Button>
          <Button onClick={() => setDialog('approve')}>Ghi nhận khách duyệt v{latest.versionNo}</Button>
        </>
      )}
    </>
  );

  return (
    <>
      <Drawer
        open={Boolean(designId)}
        onClose={onClose}
        size="lg"
        title={design?.title ?? 'Bản thiết kế'}
        description={design?.description || undefined}
        status={latest && <StatusBadge tone={DESIGN_VERSION_STATUS_TONES[latest.status]}>{DESIGN_VERSION_STATUS_LABELS[latest.status]}</StatusBadge>}
        footer={footer || undefined}
      >
        {isLoading || !design ? (
          <Skeleton className="h-40 w-full" />
        ) : (
          <div className="flex flex-col gap-6">
            {pending && permissions.canDecide && (
              <Button variant="secondary" size="sm" icon={Link2} className="self-start" onClick={() => copyPortalLink(design)}>
                Sao chép link cho khách
              </Button>
            )}

            <section className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-text">Các phiên bản</h3>
              <ul className="flex flex-col gap-3">
                {design.versions.map((v) => (
                  <li key={v.id} className="rounded-md border border-border p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium text-text">
                        v{v.versionNo} · <span className="font-normal text-text-secondary">{v.uploader?.fullName} tải lúc {formatDateTimeVN(v.createdAt)}</span>
                      </p>
                      <StatusBadge tone={DESIGN_VERSION_STATUS_TONES[v.status]}>{DESIGN_VERSION_STATUS_LABELS[v.status]}</StatusBadge>
                    </div>
                    {v.note && <p className="mt-2 text-sm whitespace-pre-wrap text-text">{v.note}</p>}
                    <a href={v.fileUrl ?? undefined} target="_blank" rel="noreferrer" className="mt-2 block">
                      {isImage(v.fileType) ? (
                        <img src={v.fileUrl} alt={`${design.title} v${v.versionNo}`} className="max-h-64 rounded-md border border-border bg-subtle object-contain" />
                      ) : (
                        <span className="inline-flex items-center gap-1 text-sm text-brand-text underline underline-offset-2">
                          <FileText size={16} strokeWidth={1.75} aria-hidden="true" />
                          {v.fileName}
                        </span>
                      )}
                    </a>
                    {v.decidedAt && (
                      <div className="mt-3 border-t border-border pt-3 text-sm">
                        <p className="text-text-secondary">
                          {v.decisionVia === 'CUSTOMER' ? 'Khách xác nhận trên cổng khách hàng' : 'Quản lý dự án ghi nhận thay khách'} lúc{' '}
                          {formatDateTimeVN(v.decidedAt)}
                        </p>
                        {v.decisionNote && <p className="mt-1 whitespace-pre-wrap text-text">{v.decisionNote}</p>}
                        {v.decisionEvidenceUrl && (
                          <a href={v.decisionEvidenceUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-brand-text underline underline-offset-2">
                            <Paperclip size={16} strokeWidth={1.75} aria-hidden="true" />
                            Xem bằng chứng đính kèm
                          </a>
                        )}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>

            <ApprovalTimeline items={toTimeline(design.history)} />
          </div>
        )}
      </Drawer>

      {design && <DesignForm isOpen={versionOpen} onClose={() => setVersionOpen(false)} projectId={design.projectId} design={design} />}

      <ConfirmDialog
        open={dialog !== null}
        onClose={closeDialog}
        onConfirm={runDecision}
        loading={decide.isPending}
        tone={dialog === 'changes' ? 'danger' : 'primary'}
        requireReason
        reasonLabel={dialog === 'changes' ? 'Khách muốn sửa gì, trả lời bằng cách nào' : 'Khách đồng ý bằng cách nào'}
        reasonPlaceholder="Ví dụ: Anh Tuấn nhắn Zalo 9h ngày 15/12…"
        title={dialog === 'changes' ? 'Ghi nhận khách yêu cầu sửa?' : `Ghi nhận khách duyệt v${latest?.versionNo ?? ''}?`}
        description="Lịch sử sẽ ghi rõ bạn ghi nhận thay khách. Phiên bản đã duyệt thì khoá, muốn sửa phải tải phiên bản mới."
        confirmLabel={dialog === 'changes' ? 'Ghi nhận yêu cầu sửa' : 'Ghi nhận khách duyệt'}
      >
        <EvidenceInput onChange={setEvidence} />
      </ConfirmDialog>
    </>
  );
}
