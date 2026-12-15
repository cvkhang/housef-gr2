import { useState } from 'react';
import { PencilRuler, Plus } from 'lucide-react';
import Button from '../../../components/ui/Button';
import EmptyState from '../../../components/ui/EmptyState';
import Pagination from '../../../components/ui/Pagination';
import Skeleton from '../../../components/ui/Skeleton';
import StatusBadge from '../../../components/ui/StatusBadge';
import Table from '../../../components/ui/Table';
import { DESIGN_VERSION_STATUS_LABELS, DESIGN_VERSION_STATUS_TONES } from '../../../lib/constants';
import { formatDateVN } from '../../../lib/format';
import useDrawerParam from '../../../lib/use-drawer-param';
import { useDesigns } from '../hooks/useDesigns';
import DesignDrawer from './DesignDrawer';
import DesignForm from './DesignForm';

const PAGE_SIZE = 20;

// Tab "Thiết kế" trong chi tiết dự án: các bản vẽ gửi khách duyệt theo phiên bản (QĐ-20).
export default function DesignPanel({ projectId }) {
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const drawer = useDrawerParam('design');
  const query = useDesigns(projectId, { page, limit: PAGE_SIZE });
  const data = query.data;
  const canUpload = data?.permissions.canUpload;

  const status = (d) =>
    d.latestVersion && (
      <StatusBadge tone={DESIGN_VERSION_STATUS_TONES[d.latestVersion.status]}>{DESIGN_VERSION_STATUS_LABELS[d.latestVersion.status]}</StatusBadge>
    );

  const columns = [
    { key: 'title', header: 'Bản vẽ', render: (d) => <span className="block truncate font-medium text-text">{d.title}</span> },
    { key: 'version', header: 'Phiên bản', width: 'w-24', render: (d) => <span className="tabular-nums">v{d.latestVersion?.versionNo}</span> },
    { key: 'status', header: 'Trạng thái', width: 'w-44', render: status },
    { key: 'createdAt', header: 'Gửi lần cuối', width: 'w-32', render: (d) => <span className="tabular-nums">{formatDateVN(d.latestVersion?.createdAt)}</span> },
  ];

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-text">Bản thiết kế</h2>
          <p className="mt-1 text-sm text-text-secondary">Mỗi lần tải lên là một phiên bản gửi khách duyệt. Phiên bản đã duyệt thì khoá.</p>
        </div>
        {canUpload && (
          <Button variant="secondary" icon={Plus} onClick={() => setFormOpen(true)}>
            Thêm bản vẽ
          </Button>
        )}
      </div>

      {query.isLoading ? (
        <Skeleton className="h-32 w-full" />
      ) : !data || data.designs.length === 0 ? (
        <EmptyState
          icon={PencilRuler}
          title="Chưa có bản thiết kế"
          description="Thêm bản vẽ mặt bằng, phối cảnh để khách xem và duyệt trên cổng khách hàng."
          action={canUpload && <Button icon={Plus} onClick={() => setFormOpen(true)}>Thêm bản vẽ</Button>}
        />
      ) : (
        <>
          <Table
            caption="Bản thiết kế của dự án"
            columns={columns}
            data={data.designs}
            onRowClick={(d) => drawer.open(String(d.id))}
            mobileItem={(d) => (
              <div className="min-w-0">
                <p className="text-text">
                  <span className="font-medium">{d.title}</span> · v{d.latestVersion?.versionNo}
                </p>
                <div className="mt-1">{status(d)}</div>
              </div>
            )}
          />
          <Pagination page={page} totalPages={data.totalPages} total={data.total} onChange={setPage} />
        </>
      )}

      <DesignForm isOpen={formOpen} onClose={() => setFormOpen(false)} projectId={projectId} />
      <DesignDrawer designId={drawer.id} onClose={drawer.close} />
    </section>
  );
}
