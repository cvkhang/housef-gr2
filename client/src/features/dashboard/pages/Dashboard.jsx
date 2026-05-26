import { useQuery } from '@tanstack/react-query';
import { NavLink } from 'react-router-dom';
import {
  CheckCircle, Clock, AlertTriangle,
  FolderOpen, Activity
} from 'lucide-react';
import { fetchDashboardMetrics, fetchActivityLogs } from '../api/dashboardApi';
import { ACTIVITY_ACTION_LABELS, ENTITY_TYPE_LABELS } from '../../../lib/constants';
import { buildActivitySentence } from '../utils/activityHelper';
import Skeleton, { SkeletonText } from '../../../components/ui/Skeleton';
import Badge from '../../../components/ui/Badge';
import BranchBadge from '../../../components/ui/BranchBadge';
import StatCard from '../components/StatCard';
import useAuthStore from '../../../stores/useAuthStore';
import { PROJECT_STATUS_LABELS } from '../../../lib/constants';

function timeAgo(dateParam) {
  if (!dateParam) return null;
  const date = typeof dateParam === 'object' ? dateParam : new Date(dateParam);
  const today = new Date();
  const seconds = Math.round((today - date) / 1000);
  const minutes = Math.round(seconds / 60);
  const isToday = today.toDateString() === date.toDateString();
  if (seconds < 5) return 'Vừa xong';
  if (seconds < 60) return `${seconds} giây trước`;
  if (seconds < 90) return '1 phút trước';
  if (minutes < 60) return `${minutes} phút trước`;
  if (isToday) return `${Math.round(minutes / 60)} giờ trước`;
  return `${Math.round(minutes / 1440)} ngày trước`;
}

export default function Dashboard() {
  const { user } = useAuthStore();
  const role = user?.role;

  const { data: metricsData, isLoading: isLoadingMetrics } = useQuery({
    queryKey: ['dashboard', 'metrics'],
    queryFn: fetchDashboardMetrics,
  });

  const { data: activityData, isLoading: isLoadingActivity } = useQuery({
    queryKey: ['dashboard', 'activity'],
    queryFn: () => fetchActivityLogs({ limit: 3 }),
    refetchInterval: 30000,
  });

  const projectList = metricsData?.projectList || [];
  const metrics = {
    activeProjects: metricsData?.activeProjects || 0,
    pendingReviews: metricsData?.pendingReviews || 0,
    overdueTasks: metricsData?.overdueTasks || 0,
    completedTasks: metricsData?.completedTasks || 0,
  };

  // Greeting
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Chào buổi sáng' : hour < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';

  return (
    <div className="space-y-12">
      {/* Page Header */}
      <section className="space-y-1">
        <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">{greeting},</p>
        <h2 className="text-4xl font-extrabold tracking-tight text-on-surface">{user?.fullName || 'Nhân viên'}</h2>
        <p className="text-on-surface-variant text-sm">
          {role === 'ADMIN' && 'Tổng quan hệ thống — Housef Design Studio.'}
          {role === 'BOD' && 'Báo cáo chiến lược & KPI toàn công ty.'}
          {role === 'MANAGER' && 'Theo dõi tiến độ dự án và đội nhóm.'}
          {role === 'STAFF' && 'Tổng quan công việc được giao hôm nay.'}
        </p>
      </section>

      {/* Metric Cards */}
      {isLoadingMetrics ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-0 bg-outline-variant/10 border border-outline-variant/10 last:border-r-0">
          <StatCard
            icon={FolderOpen}
            value={metrics.activeProjects}
            label="Dự án Đang chạy"
            variant="default"
          />
          <StatCard
            icon={Clock}
            value={metrics.pendingReviews}
            label="Chờ nghiệm thu"
            variant="primary"
            highlight={metrics.pendingReviews > 0}
          />
          <StatCard
            icon={AlertTriangle}
            value={metrics.overdueTasks}
            label="Công việc quá hạn"
            variant={metrics.overdueTasks > 0 ? 'error' : 'default'}
          />
          <StatCard
            icon={CheckCircle}
            value={metrics.completedTasks}
            label="Đã hoàn thành"
            variant="success"
          />
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">

        {/* LEFT: Active Projects Table */}
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold tracking-tight text-on-surface">Dự án Đang chạy</h3>
            <NavLink to="/projects"
              className="text-[0.6875rem] font-bold text-primary uppercase tracking-widest border-b border-primary/30 pb-0.5 hover:border-primary transition-colors">
              Xem tất cả →
            </NavLink>
          </div>

          <div className="overflow-hidden bg-surface-container-low border border-outline-variant/10">
            {isLoadingMetrics ? (
              <div className="p-8"><SkeletonText lines={5} /></div>
            ) : projectList.length === 0 ? (
              <div className="p-12 text-center">
                <FolderOpen size={32} className="mx-auto mb-3 text-on-surface-variant opacity-30" />
                <p className="text-sm text-on-surface-variant">Không có dự án nào đang hoạt động.</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant/10">
                    <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">Dự Án</th>
                    <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">Tiến độ</th>
                    <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant text-right">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/5">
                  {projectList.map((project) => (
                    <tr key={project.id} className="hover:bg-surface-container-highest transition-colors group">
                      <td className="px-8 py-5">
                        <NavLink to={`/projects/${project.id}`} className="block">
                          <p className="font-medium text-on-surface group-hover:text-primary transition-colors">{project.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            {project.branch && <BranchBadge branch={project.branch} />}
                            <p className="text-xs text-on-surface-variant">{project.address || 'Chưa có địa chỉ'}</p>
                          </div>
                        </NavLink>
                      </td>
                      <td className="px-8 py-5 w-44">
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[10px] font-bold tracking-tight text-on-surface-variant">
                            <span>{Math.round(project.progress)}%</span>
                          </div>
                          <div className="h-1 w-full bg-outline-variant/20">
                            <div
                              className="h-full bg-primary transition-all duration-700"
                              style={{ width: `${project.progress}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5 text-right">
                        <Badge variant={
                          project.status === 'COMPLETED' ? 'success' :
                          project.status === 'IN_PROGRESS' ? 'primary' :
                          project.status === 'CANCELLED' ? 'error' : 'default'
                        }>
                          {PROJECT_STATUS_LABELS[project.status] || project.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

        </div>

        {/* RIGHT: Recent Activity Feed */}
        <div className="space-y-6 lg:sticky lg:top-24">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold tracking-tight text-on-surface">Hoạt động</h3>
            {(role === 'ADMIN' || role === 'BOD' || role === 'MANAGER') && (
              <NavLink to="/activity-log"
                className="text-[0.6875rem] font-bold text-primary uppercase tracking-widest border-b border-primary/30 pb-0.5 hover:border-primary transition-colors">
                Xem tất cả →
              </NavLink>
            )}
          </div>

          <div className="relative space-y-8 pl-6 border-l border-outline-variant/20 min-h-[280px]">
            {isLoadingActivity ? (
              Array(3).fill(0).map((_, i) => (
                <div key={i} className="relative space-y-2">
                  <div className="absolute -left-[31px] top-1 w-2.5 h-2.5 bg-outline-variant" />
                  <SkeletonText lines={2} />
                </div>
              ))
            ) : (activityData?.activities || []).length === 0 ? (
              <div className="flex flex-col items-center py-10 text-on-surface-variant gap-3">
                <Activity size={28} className="opacity-30" />
                <p className="text-sm">Chưa có hoạt động nào.</p>
              </div>
            ) : (
              (activityData?.activities || []).slice(0, 3).map((activity, index) => {
                return (
                  <div key={activity.id} className="relative">
                    <div className={`absolute -left-[31px] top-1 w-2.5 h-2.5 ${index === 0 ? 'bg-primary' : 'bg-outline-variant'}`} />
                    <div className="space-y-1.5">
                      <p className={`text-[10px] font-bold uppercase tracking-widest ${index === 0 ? 'text-primary' : 'text-on-surface-variant'}`}>
                        {timeAgo(activity.createdAt)}
                      </p>
                      <div className="flex items-start gap-2 flex-wrap">
                        <p className="text-sm text-on-surface-variant leading-relaxed min-w-0">
                          <span className="font-bold text-on-surface mr-1.5">
                            {activity.user?.fullName || 'Hệ thống'}
                          </span>
                          {buildActivitySentence(activity)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[9px] px-1.5 py-0.5 font-bold uppercase tracking-wide border border-current rounded-sm ${index === 0 ? 'text-primary' : 'text-on-surface-variant/50'}`}>
                          {ACTIVITY_ACTION_LABELS[activity.action] || activity.action}
                        </span>
                        <span className="text-[9px] text-on-surface-variant/40 font-mono">
                          {ENTITY_TYPE_LABELS[activity.entityType] || activity.entityType} #{activity.entityId}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
