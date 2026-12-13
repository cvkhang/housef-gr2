import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import EmptyState from '../../../components/ui/EmptyState';
import PageHeader from '../../../components/ui/PageHeader';
import Pagination from '../../../components/ui/Pagination';
import Select from '../../../components/ui/Select';
import { SkeletonText } from '../../../components/ui/Skeleton';
import { ENTITY_TYPE_LABELS } from '../../../lib/constants';
import { formatDateVN } from '../../../lib/format';
import useSearchParamState from '../../../lib/use-search-param-state';
import { fetchActivityLogs } from '../api/dashboardApi';
import { buildActivitySentence } from '../utils/activityHelper';

const PAGE_SIZE = 30;

const ENTITY_ROUTES = {
  PROJECT: (id) => `/projects/${id}`,
  TASK: (id) => `/tasks/${id}`,
};

const dayLabel = (date) => {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return 'Hôm nay';
  if (date.toDateString() === yesterday.toDateString()) return 'Hôm qua';
  return formatDateVN(date);
};

const formatTime = (value) => new Date(value).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

// API trả về mới nhất trước, nên các mục cùng ngày luôn đứng liền nhau.
const groupByDay = (activities) => {
  const groups = [];
  activities.forEach((a) => {
    const date = new Date(a.createdAt);
    const key = date.toDateString();
    if (groups.at(-1)?.key !== key) groups.push({ key, label: dayLabel(date), items: [] });
    groups.at(-1).items.push(a);
  });
  return groups;
};

export default function ActivityLog() {
  const [pageParam, setPage] = useSearchParamState('page', '1');
  const [entityType, setEntityType] = useSearchParamState('type', '');
  const page = Number(pageParam) || 1;

  const query = useQuery({
    queryKey: ['activity-log', { page, entityType }],
    queryFn: () => fetchActivityLogs({ page, limit: PAGE_SIZE, entityType: entityType || undefined }),
    placeholderData: keepPreviousData,
  });

  const groups = groupByDay(query.data?.activities ?? []);

  return (
    <div className="max-w-3xl">
      <PageHeader title="Nhật ký hoạt động" description="Ai đã làm gì, trên dự án và công việc nào." />

      <Select
        label="Loại đối tượng"
        className="mb-4 md:w-56"
        value={entityType}
        onChange={(e) => {
          setEntityType(e.target.value);
          setPage(null);
        }}
        options={[{ value: '', label: 'Tất cả' }, ...Object.entries(ENTITY_TYPE_LABELS).map(([value, label]) => ({ value, label }))]}
      />

      {query.isLoading ? (
        <div className="flex flex-col gap-5 rounded-md border border-border bg-surface p-4">
          <SkeletonText lines={2} />
          <SkeletonText lines={2} />
          <SkeletonText lines={2} />
        </div>
      ) : query.isError ? (
        <div className="rounded-md border border-border bg-surface">
          <EmptyState
            icon={Activity}
            title="Không tải được nhật ký"
            description="Kiểm tra kết nối rồi thử lại."
            action={<Button variant="secondary" onClick={() => query.refetch()}>Thử lại</Button>}
          />
        </div>
      ) : groups.length === 0 ? (
        <div className="rounded-md border border-border bg-surface">
          <EmptyState
            icon={Activity}
            title={entityType ? 'Không có hoạt động khớp bộ lọc' : 'Chưa có hoạt động'}
            description={entityType ? 'Chọn loại đối tượng khác để xem.' : 'Thao tác trên dự án và công việc sẽ hiện ở đây.'}
          />
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {groups.map((group) => (
            <section key={group.key}>
              <h2 className="mb-2 text-sm font-semibold text-text">{group.label}</h2>
              <ul className="divide-y divide-border rounded-md border border-border bg-surface">
                {group.items.map((a) => {
                  const route = ENTITY_ROUTES[a.entityType]?.(a.entityId);
                  return (
                    <li key={a.id} className="flex items-start gap-4 px-4 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-text-secondary">
                          <span className="font-medium text-text">{a.user?.fullName ?? 'Hệ thống'}</span> {buildActivitySentence(a)}
                        </p>
                        {route && (
                          <Link to={route} className="mt-1 inline-block text-xs text-brand-text hover:underline">
                            Mở {ENTITY_TYPE_LABELS[a.entityType]?.toLowerCase()}
                          </Link>
                        )}
                      </div>
                      <time dateTime={a.createdAt} className="shrink-0 text-xs text-text-secondary tabular-nums">
                        {formatTime(a.createdAt)}
                      </time>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}

      <Pagination page={page} totalPages={query.data?.totalPages} total={query.data?.total} onChange={(p) => setPage(String(p))} />
    </div>
  );
}
