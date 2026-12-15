import { Link, useParams } from 'react-router-dom';
import { ChevronRight, FileCheck, PencilRuler } from 'lucide-react';
import Card from '../../../components/ui/Card';
import EmptyState from '../../../components/ui/EmptyState';
import Pagination from '../../../components/ui/Pagination';
import { SkeletonText } from '../../../components/ui/Skeleton';
import StatusBadge from '../../../components/ui/StatusBadge';
import { formatDateVN, formatMoney } from '../../../lib/format';
import useSearchParamState from '../../../lib/use-search-param-state';
import { usePortalChangeOrders, usePortalDesigns } from '../hooks/usePortal';
import { PORTAL_CHANGE_ORDER_STATUS, PORTAL_DESIGN_STATUS } from '../portal-labels';

import AcceptanceList from '../../acceptances/components/acceptance-list';

const PAGE_SIZE = 20;

// Các phiếu HouseF gửi khách xem và phản hồi.
export default function PortalApprovals() {
  const { projectId } = useParams();
  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-xl font-semibold text-text md:text-2xl">Cần duyệt</h1>
      <AcceptanceList projectId={projectId} portal />
      <DesignList projectId={projectId} />
      <ChangeOrderList projectId={projectId} />
    </div>
  );
}

function DesignList({ projectId }) {
  const [pageParam, setPage] = useSearchParamState('designPage', '1');
  const page = Number(pageParam) || 1;
  const { data, isLoading, isError } = usePortalDesigns(projectId, { page, limit: PAGE_SIZE });
  const designs = data?.designs ?? [];

  return (
    <section className="flex flex-col gap-3">
      <div>
        <h2 className="text-lg font-semibold text-text">Bản thiết kế</h2>
        <p className="mt-1 text-text-secondary">Bạn xem bản vẽ, duyệt hoặc ghi ý kiến cần sửa. Mỗi lần sửa, HouseF gửi một phiên bản mới.</p>
      </div>
      <Card padded={false}>
        {isLoading ? (
          <SkeletonText lines={3} className="p-4" />
        ) : isError ? (
          <p className="p-4 text-text-secondary">Chưa tải được bản thiết kế. Kiểm tra kết nối mạng rồi tải lại trang.</p>
        ) : designs.length === 0 ? (
          <EmptyState icon={PencilRuler} title="Chưa có bản thiết kế" description="Khi HouseF gửi bản vẽ, bản vẽ sẽ hiện ở đây để bạn xem và duyệt." />
        ) : (
          <ul className="divide-y divide-border">
            {designs.map((d) => {
              const s = PORTAL_DESIGN_STATUS[d.latestVersion?.status] ?? PORTAL_DESIGN_STATUS.SUPERSEDED;
              return (
                <li key={d.id}>
                  <Link to={`/portal/p/${projectId}/designs/${d.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-subtle">
                    <div className="min-w-0 flex-1">
                      <p className="text-text">{d.title}</p>
                      <p className="text-sm text-text-secondary tabular-nums">
                        Phiên bản {d.latestVersion?.versionNo} · gửi ngày {formatDateVN(d.latestVersion?.createdAt)}
                      </p>
                    </div>
                    <StatusBadge tone={s.tone}>{s.label}</StatusBadge>
                    <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-text-tertiary" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
      <Pagination page={page} totalPages={data?.totalPages} total={data?.total} onChange={(p) => setPage(String(p))} />
    </section>
  );
}

// Phiếu chờ duyệt ở trên (server sắp xếp).
function ChangeOrderList({ projectId }) {
  const [pageParam, setPage] = useSearchParamState('page', '1');
  const page = Number(pageParam) || 1;
  const { data, isLoading, isError } = usePortalChangeOrders(projectId, { page, limit: PAGE_SIZE });
  const orders = data?.changeOrders ?? [];

  return (
    <section className="flex flex-col gap-3">
      <div>
        <h2 className="text-lg font-semibold text-text">Phiếu phát sinh</h2>
        <p className="mt-1 text-text-secondary">
          Phiếu phát sinh là phần việc thêm hoặc bớt so với hợp đồng. Bạn duyệt thì giá trị hợp đồng được cập nhật theo phiếu.
        </p>
      </div>

      {data?.contract && (
        <Card>
          <dl className="grid grid-cols-2 gap-4">
            <div>
              <dt className="text-sm text-text-secondary">Giá trị hợp đồng ban đầu</dt>
              <dd className="font-medium tabular-nums">{formatMoney(data.contract.originalValue)}</dd>
            </div>
            <div>
              <dt className="text-sm text-text-secondary">Giá trị hiện tại</dt>
              <dd className="font-medium tabular-nums">{formatMoney(data.contract.currentValue)}</dd>
            </div>
          </dl>
        </Card>
      )}

      <Card padded={false}>
        {isLoading ? (
          <SkeletonText lines={4} className="p-4" />
        ) : isError ? (
          <p className="p-4 text-text-secondary">Chưa tải được danh sách phiếu. Kiểm tra kết nối mạng rồi tải lại trang.</p>
        ) : orders.length === 0 ? (
          <EmptyState icon={FileCheck} title="Chưa có phiếu phát sinh" description="Khi HouseF gửi phiếu phát sinh, phiếu sẽ hiện ở đây để bạn xem và duyệt." />
        ) : (
          <ul className="divide-y divide-border">
            {orders.map((o) => {
              const s = PORTAL_CHANGE_ORDER_STATUS[o.status];
              return (
                <li key={o.id}>
                  <Link to={`/portal/p/${projectId}/change-orders/${o.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-subtle">
                    <div className="min-w-0 flex-1">
                      <p className="text-text">
                        Phiếu {o.code}: {o.title}
                      </p>
                      <p className="text-sm text-text-secondary tabular-nums">
                        {formatMoney(o.totalAmount)} · gửi ngày {formatDateVN(o.submittedAt)}
                      </p>
                    </div>
                    <StatusBadge tone={s.tone}>{s.label}</StatusBadge>
                    <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-text-tertiary" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
      <Pagination page={page} totalPages={data?.totalPages} total={data?.total} onChange={(p) => setPage(String(p))} />
    </section>
  );
}
