
import { ClipboardCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import EmptyState from '../../../components/ui/EmptyState';
import Pagination from '../../../components/ui/Pagination';
import { SkeletonText } from '../../../components/ui/Skeleton';
import StatusBadge from '../../../components/ui/StatusBadge';
import { ACCEPTANCE_STATUS } from '../../../lib/constants';
import useSearchParamState from '../../../lib/use-search-param-state';
import { useAcceptances } from '../hooks/use-acceptances';

export default function AcceptanceList({ projectId, portal = false, onOpen, onCreate, canManage }) {
  const [pageParam, setPage] = useSearchParamState('acceptancePage', '1');
  const page = Math.max(1, Number(pageParam) || 1);
  const query = useAcceptances(projectId, portal, { page, limit: 20 });
  const { data } = query;
  const canCreate = canManage && data?.signed;

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-text">Phiếu nghiệm thu</h2>
        {canCreate && data.acceptances.length > 0 && <Button onClick={onCreate}>Lập phiếu nghiệm thu</Button>}
      </div>
      <Card padded={false}>
        {query.isPending ? <SkeletonText lines={3} className="p-4" /> : query.isError ? (
          <EmptyState title="Chưa tải được phiếu nghiệm thu" action={<Button variant="secondary" onClick={() => query.refetch()}>Thử lại</Button>} />
        ) : data.acceptances.length === 0 ? (
          <EmptyState icon={ClipboardCheck} title="Chưa có phiếu nghiệm thu"
            description={portal ? 'Phiếu sẽ hiện ở đây khi HouseF gửi cho bạn.' : data.signed ? undefined : 'Cần ký hợp đồng để lập phiếu.'}
            action={canCreate && <Button onClick={onCreate}>Lập phiếu nghiệm thu</Button>} />
        ) : (
          <ul className="divide-y divide-border">
            {data.acceptances.map((item) => {
              const { label, tone } = ACCEPTANCE_STATUS[item.status];
              return (
                <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2">
                  {portal ? (
                    <Link className="min-h-11 min-w-0 content-center break-words text-brand-text hover:underline"
                      to={'/portal/p/' + projectId + '/acceptances/' + item.id}>{item.title}</Link>
                  ) : (
                    <Button variant="ghost" onClick={() => onOpen(String(item.id))} title={item.title} className="min-w-0 text-left">
                      <span className="truncate">{item.title}</span>
                    </Button>
                  )}
                  <StatusBadge tone={tone}>{label}</StatusBadge>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
      <Pagination page={page} totalPages={data?.totalPages} total={data?.total} onChange={(next) => setPage(String(next))} />
    </section>
  );
}
