import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, FileText, PencilRuler } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import EmptyState from '../../../components/ui/EmptyState';
import ImageViewer from '../../../components/ui/ImageViewer';
import { SkeletonText } from '../../../components/ui/Skeleton';
import StatusBadge from '../../../components/ui/StatusBadge';
import { formatDateTimeVN } from '../../../lib/format';
import { useDecidePortalDesign, usePortalDesign } from '../hooks/usePortal';
import { PORTAL_DESIGN_STATUS } from '../portal-labels';

const isImage = (type) => type?.startsWith('image/');

function VersionFile({ version, title, onZoom }) {
  if (!version.fileUrl) return <p className="text-text-secondary">Chưa mở được tệp, tải lại trang sau ít phút.</p>;
  if (isImage(version.fileType)) {
    return (
      <button type="button" onClick={onZoom} aria-label={`Phóng to ${title} phiên bản ${version.versionNo}`} className="block w-full">
        <img src={version.fileUrl} alt="" className="max-h-128 w-full rounded-md border border-border bg-subtle object-contain" />
      </button>
    );
  }
  return (
    <a href={version.fileUrl} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-2 text-brand-text underline underline-offset-2">
      <FileText size={20} strokeWidth={1.75} aria-hidden="true" />
      Mở bản vẽ ({version.fileName})
    </a>
  );
}

export default function PortalDesign() {
  const { projectId, designId } = useParams();
  const { data: design, isLoading, isError } = usePortalDesign(designId);
  const decide = useDecidePortalDesign();
  const [dialog, setDialog] = useState(null);
  const [zoom, setZoom] = useState(null);

  const back = (
    <Link to={`/portal/p/${projectId}/approvals`} className="flex min-h-11 items-center gap-1 self-start text-sm text-text-secondary hover:text-text md:min-h-0">
      <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
      Cần duyệt
    </Link>
  );

  if (isLoading) return <SkeletonText lines={6} />;
  if (isError || !design) {
    return (
      <div className="flex flex-col gap-4">
        {back}
        <EmptyState icon={PencilRuler} title="Không mở được bản vẽ" description="Bản vẽ không tồn tại hoặc không thuộc dự án của bạn." />
      </div>
    );
  }

  const [latest, ...older] = design.versions;
  const pending = latest.status === 'PENDING_CUSTOMER';
  const status = PORTAL_DESIGN_STATUS[latest.status];
  const images = design.versions.filter((v) => isImage(v.fileType)).map((v) => ({
    id: v.id,
    src: v.fileUrl,
    alt: `${design.title} phiên bản ${v.versionNo}`,
    caption: `${design.title}, phiên bản ${v.versionNo}`,
  }));
  const zoomTo = (versionId) => setZoom(images.findIndex((img) => img.id === versionId));

  const runDecision = (note) => {
    const approved = dialog === 'approve';
    decide.mutate(
      { versionId: latest.id, approved, note },
      {
        onSuccess: () => {
          setDialog(null);
          toast.success(approved ? 'Đã duyệt bản vẽ' : 'Đã gửi ý kiến, HouseF sẽ sửa và gửi phiên bản mới');
        },
      },
    );
  };

  return (
    <div className="flex flex-col gap-4 pb-20 md:pb-0">
      {back}
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-semibold text-text md:text-2xl">{design.title}</h1>
          <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
        </div>
        {design.description && <p className="mt-1 text-text-secondary">{design.description}</p>}
      </div>

      <Card>
        <h2 className="text-lg font-semibold text-text">Phiên bản {latest.versionNo}</h2>
        <p className="mb-3 text-sm text-text-secondary">Gửi lúc {formatDateTimeVN(latest.createdAt)}</p>
        {latest.note && <p className="mb-3 whitespace-pre-wrap">{latest.note}</p>}
        <VersionFile version={latest} title={design.title} onZoom={() => zoomTo(latest.id)} />
        {latest.decidedAt && (
          <p className="mt-3 border-t border-border pt-3 text-text-secondary">
            {latest.status === 'APPROVED' ? 'Đã duyệt' : 'Đã yêu cầu sửa'} lúc {formatDateTimeVN(latest.decidedAt)}
            {latest.decisionVia === 'ON_BEHALF' && ' (HouseF ghi nhận theo trao đổi với bạn)'}
            {latest.decisionNote && `: ${latest.decisionNote}`}
          </p>
        )}
      </Card>

      {older.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold text-text">Các phiên bản trước</h2>
          <ul className="flex flex-col gap-3">
            {older.map((v) => {
              const s = PORTAL_DESIGN_STATUS[v.status];
              return (
                <li key={v.id}>
                  <Card>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <p className="font-medium">Phiên bản {v.versionNo}</p>
                      <StatusBadge tone={s.tone}>{s.label}</StatusBadge>
                    </div>
                    {v.decisionNote && <p className="mb-2 text-sm text-text-secondary">Ý kiến: {v.decisionNote}</p>}
                    <VersionFile version={v} title={design.title} onZoom={() => zoomTo(v.id)} />
                  </Card>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {pending && (
        <div className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-20 flex gap-2 border-t border-border bg-surface p-3 md:static md:border-0 md:bg-transparent md:p-0">
          <Button variant="secondary" onClick={() => setDialog('changes')} className="flex-1 md:flex-none">
            Cần sửa
          </Button>
          <Button onClick={() => setDialog('approve')} className="flex-2 md:flex-none">
            Duyệt phiên bản {latest.versionNo}
          </Button>
        </div>
      )}

      <ImageViewer images={images} index={zoom} onChange={setZoom} onClose={() => setZoom(null)} />

      <ConfirmDialog
        open={dialog !== null}
        onClose={() => setDialog(null)}
        onConfirm={runDecision}
        loading={decide.isPending}
        requireReason={dialog === 'changes'}
        reasonLabel="Bạn muốn sửa gì"
        reasonPlaceholder="Ví dụ: Tủ bếp rộng thêm 20 cm, đổi màu gỗ sáng hơn…"
        title={dialog === 'changes' ? 'Gửi ý kiến cần sửa?' : `Duyệt phiên bản ${latest.versionNo}?`}
        description={
          dialog === 'changes'
            ? 'HouseF sửa theo ý kiến của bạn rồi gửi phiên bản mới.'
            : 'Bản vẽ đã duyệt được dùng để thi công. Muốn đổi sau này, HouseF sẽ gửi phiên bản mới để bạn duyệt lại.'
        }
        confirmLabel={dialog === 'changes' ? 'Gửi ý kiến' : `Duyệt phiên bản ${latest.versionNo}`}
      />
    </div>
  );
}
