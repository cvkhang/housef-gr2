import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, FolderOpen } from 'lucide-react';
import EmptyState from '../../../components/ui/EmptyState';
import PageHeader from '../../../components/ui/PageHeader';
import ProgressBar from '../../../components/ui/ProgressBar';
import Skeleton, { SkeletonText } from '../../../components/ui/Skeleton';
import StatusBadge from '../../../components/ui/StatusBadge';
import Table from '../../../components/ui/Table';
import { PROJECT_STATUS_LABELS, PROJECT_STATUS_TONES } from '../../../lib/constants';
import { formatDateTimeVN, timeAgo } from '../../../lib/format';
import useAuthStore from '../../../stores/useAuthStore';
import { fetchActivityLogs, fetchDashboardMetrics } from '../api/dashboardApi';
import { buildActivitySentence } from '../utils/activityHelper';

const ROLE_DESCRIPTIONS = {
  ADMIN: 'Tình hình dự án và công việc toàn hệ thống.',
  BOD: 'Tình hình dự án và công việc toàn công ty.',
  MANAGER: 'Tiến độ các dự án và đội nhóm bạn quản lý.',
  STAFF: 'Các dự án và công việc bạn đang tham gia.',
};

// Một dòng số liệu gọn đặt ngay trên bảng dự án (DESIGN.md mục 10: không dùng lưới thẻ KPI).
function Metrics({ metrics, loading }) {
  const items = [
    { label: 'Dự án đang chạy', value: metrics?.activeProjects },
    { label: 'Việc chờ duyệt', value: metrics?.pendingReviews },
    { label: 'Việc quá hạn', value: metrics?.overdueTasks, danger: true },
    { label: 'Việc đã hoàn thành', value: metrics?.completedTasks },
  ];
  return (
    <dl className="grid grid-cols-2 rounded-md border border-border bg-surface md:grid-cols-4">
      {items.map((item, i) => (
        <div
          key={item.label}
          className={`px-4 py-3 ${i % 2 === 1 ? 'border-l border-border' : ''} ${i >= 2 ? 'border-t border-border md:border-t-0' : ''} ${i === 2 ? 'md:border-l' : ''}`}
        >
          <dt className="text-sm text-text-secondary">{item.label}</dt>
          <dd
            className={`mt-1 text-2xl font-semibold tabular-nums ${item.danger && item.value > 0 ? 'text-danger' : 'text-text'}`}
          >
            {loading ? <Skeleton className="h-8 w-12" /> : (item.value ?? 0)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function SectionTitle({ title, to, linkLabel }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="text-lg font-semibold text-text">{title}</h2>
      {to && (
        <Link to={to} className="text-sm font-medium text-brand-text hover:underline">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const canSeeLog = ['ADMIN', 'BOD', 'MANAGER'].includes(user?.role);

  const metricsQuery = useQuery({ queryKey: ['dashboard', 'metrics'], queryFn: fetchDashboardMetrics });
  const activityQuery = useQuery({
    queryKey: ['dashboard', 'activity'],
    queryFn: () => fetchActivityLogs({ limit: 6 }),
    refetchInterval: 30000,
  });

  const projects = metricsQuery.data?.projectList ?? [];
  const activities = activityQuery.data?.activities ?? [];

  const columns = [
    {
      key: 'name',
      header: 'Dự án',
      render: (p) => (
        <div className="min-w-0 py-2">
          <Link to={`/projects/${p.id}`} className="block truncate font-medium text-text hover:underline" onClick={(e) => e.stopPropagation()}>
            {p.name}
          </Link>
          {p.address && (
            <p className="max-w-md truncate text-xs text-text-secondary" title={p.address}>
              {p.address}
            </p>
          )}
        </div>
      ),
    },
    { key: 'progress', header: 'Tiến độ', width: 'w-44', render: (p) => <ProgressBar value={p.progress} /> },
    {
      key: 'status',
      header: 'Trạng thái',
      width: 'w-36',
      render: (p) => (
        <StatusBadge tone={PROJECT_STATUS_TONES[p.status]}>{PROJECT_STATUS_LABELS[p.status] ?? p.status}</StatusBadge>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Tổng quan" description={ROLE_DESCRIPTIONS[user?.role]} />

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
        <section className="flex flex-col gap-4 xl:col-span-2">
          <Metrics metrics={metricsQuery.data} loading={metricsQuery.isLoading} />
          <div>
            <SectionTitle title="Dự án đang chạy" to="/projects" linkLabel="Xem tất cả dự án" />
            <Table
              columns={columns}
              data={projects}
              loading={metricsQuery.isLoading}
              error={metricsQuery.isError ? 'Không tải được danh sách dự án.' : null}
              onRetry={metricsQuery.refetch}
              onRowClick={(p) => navigate(`/projects/${p.id}`)}
              empty={{ icon: FolderOpen, title: 'Chưa có dự án nào đang chạy', description: 'Dự án chuyển sang "Đang tiến hành" sẽ hiện ở đây.' }}
              mobileItem={(p) => (
                <div className="flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-medium text-text">{p.name}</span>
                    <StatusBadge tone={PROJECT_STATUS_TONES[p.status]}>{PROJECT_STATUS_LABELS[p.status]}</StatusBadge>
                  </div>
                  <ProgressBar value={p.progress} />
                </div>
              )}
            />
          </div>
        </section>

        <section>
          <SectionTitle title="Hoạt động gần đây" to={canSeeLog ? '/activity-log' : null} linkLabel="Xem nhật ký" />
          <div className="rounded-md border border-border bg-surface">
            {activityQuery.isLoading ? (
              <div className="flex flex-col gap-5 p-4">
                <SkeletonText lines={2} />
                <SkeletonText lines={2} />
                <SkeletonText lines={2} />
              </div>
            ) : activities.length === 0 ? (
              <EmptyState icon={Activity} title="Chưa có hoạt động" description="Thao tác trên dự án và công việc sẽ hiện ở đây." />
            ) : (
              <ul className="divide-y divide-border">
                {activities.map((a) => (
                  <li key={a.id} className="px-4 py-3">
                    <p className="text-sm text-text-secondary">
                      <span className="font-medium text-text">{a.user?.fullName ?? 'Hệ thống'}</span> {buildActivitySentence(a)}
                    </p>
                    <p className="mt-1 text-xs text-text-secondary" title={formatDateTimeVN(a.createdAt)}>
                      {timeAgo(a.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
