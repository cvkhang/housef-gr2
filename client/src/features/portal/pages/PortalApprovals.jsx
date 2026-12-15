import { Link, useParams } from 'react-router-dom';
import { ChevronRight, FileCheck } from 'lucide-react';
import Card from '../../../components/ui/Card';
import EmptyState from '../../../components/ui/EmptyState';
import Pagination from '../../../components/ui/Pagination';
import { SkeletonText } from '../../../components/ui/Skeleton';
import StatusBadge from '../../../components/ui/StatusBadge';
import { formatDateVN, formatMoney } from '../../../lib/format';
import useSearchParamState from '../../../lib/use-search-param-state';
import { usePortalChangeOrders } from '../hooks/usePortal';
import { PORTAL_CHANGE_ORDER_STATUS } from '../portal-labels';

const PAGE_SIZE = 20;

// "Cần duyệt": phiếu phát sinh HouseF gửi cho khách. Phiếu chờ duyệt ở trên (server sắp xếp).
export default function PortalApprovals() {
  const { projectId } = useParams();
  const [pageParam, setPage] = useSearchParamState('page', '1');
  const page = Number(pageParam) || 1;
  const { data, isLoading, isError } = usePortalChangeOrders(projectId, { page, limit: PAGE_SIZE });
  const orders = data?.changeOrders ?? [];

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold text-text md:text-2xl">Cần duyệt</h1>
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
          <EmptyState icon={FileCheck} title="Không có gì cần duyệt" description="Khi HouseF gửi phiếu phát sinh, phiếu sẽ hiện ở đây để bạn xem và duyệt." />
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
    </div>
  );
}
