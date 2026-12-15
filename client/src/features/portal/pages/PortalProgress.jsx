import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Camera, FolderOpen, Mail, Phone } from 'lucide-react';
import Card from '../../../components/ui/Card';
import EmptyState from '../../../components/ui/EmptyState';
import Pagination from '../../../components/ui/Pagination';
import ProgressBar from '../../../components/ui/ProgressBar';
import { SkeletonText } from '../../../components/ui/Skeleton';
import StatusBadge from '../../../components/ui/StatusBadge';
import { formatDateVN } from '../../../lib/format';
import useSearchParamState from '../../../lib/use-search-param-state';
import PhotoGrid from '../components/PhotoGrid';
import { usePortalPhotos, usePortalProject, usePortalTasks } from '../hooks/usePortal';
import { PORTAL_PROJECT_STATUS, PORTAL_TASK_STATUS } from '../portal-labels';

import { PaymentSummary } from '../../payments/components/payment-panel';
import { usePayments } from '../../payments/hooks/use-payments';

const TASK_PAGE_SIZE = 50;
const LATEST_PHOTOS = 8;

// Trang đầu hiển thị tiến độ, các phiếu cần duyệt và công nợ của khách.
export default function PortalProgress() {
  const { projectId } = useParams();
  const { data: project, isLoading, isError } = usePortalProject(projectId);

  const { data: payments } = usePayments(projectId, true);

  if (isLoading) return <SkeletonText lines={6} />;
  if (isError || !project) {
    return <EmptyState icon={FolderOpen} title="Không mở được dự án" description="Dự án không tồn tại hoặc không thuộc tài khoản của bạn." />;
  }

  const status = PORTAL_PROJECT_STATUS[project.status] ?? PORTAL_PROJECT_STATUS.PLANNING;
  const { total, done } = project.tasks;
  const percent = total > 0 ? (done * 100) / total : 0;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-semibold text-text md:text-2xl">{project.name}</h1>
          <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
        </div>
        {project.address && <p className="mt-1 text-text-secondary">{project.address}</p>}
      </div>

      {(project.pendingDesigns > 0 || project.pendingChangeOrders > 0 || project.pendingAcceptances > 0) && (
        <Link
          to={`/portal/p/${projectId}/approvals`}
          className="flex items-center justify-between gap-3 rounded-md border border-warning bg-warning-soft p-4"
        >
          <span>
            Đang chờ bạn duyệt:{' '}
            {[
              project.pendingAcceptances > 0 && project.pendingAcceptances + ' phiếu nghiệm thu',
              project.pendingDesigns > 0 && `${project.pendingDesigns} bản thiết kế`,
              project.pendingChangeOrders > 0 && `${project.pendingChangeOrders} phiếu phát sinh`,
            ]
              .filter(Boolean)
              .join(', ')}
            .
          </span>
          <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
        </Link>
      )}

      {payments?.summary && <PaymentSummary summary={payments.summary} />}

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-2">
          <h2 className="text-lg font-semibold text-text">Tiến độ</h2>
          <ProgressBar value={percent} label="Tiến độ công trình" className="mt-3" />
          <p className="mt-2 text-text-secondary tabular-nums">
            {total > 0 ? `Đã xong ${done}/${total} hạng mục công việc.` : 'Chưa có hạng mục công việc nào.'}
          </p>
          {(project.startDate || project.endDate) && (
            <dl className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <dt className="text-sm text-text-secondary">Bắt đầu</dt>
                <dd className="tabular-nums">{formatDateVN(project.startDate) || 'Chưa định'}</dd>
              </div>
              <div>
                <dt className="text-sm text-text-secondary">Dự kiến bàn giao</dt>
                <dd className="tabular-nums">{formatDateVN(project.endDate) || 'Chưa định'}</dd>
              </div>
            </dl>
          )}
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-text">Người phụ trách</h2>
          {project.contact ? (
            <div className="mt-3 flex flex-col gap-2">
              <p className="font-medium">{project.contact.fullName}</p>
              <p className="text-sm text-text-secondary">Trưởng dự án</p>
              {project.contact.phone && (
                <a href={`tel:${project.contact.phone}`} className="flex min-h-11 items-center gap-2 text-brand-text tabular-nums md:min-h-0">
                  <Phone size={16} strokeWidth={1.75} aria-hidden="true" />
                  {project.contact.phone}
                </a>
              )}
              {project.contact.email && (
                <a href={`mailto:${project.contact.email}`} className="flex min-h-11 items-center gap-2 break-all text-brand-text md:min-h-0">
                  <Mail size={16} strokeWidth={1.75} aria-hidden="true" />
                  {project.contact.email}
                </a>
              )}
            </div>
          ) : (
            <p className="mt-3 text-text-secondary">HouseF sẽ cập nhật người phụ trách sớm.</p>
          )}
        </Card>
      </div>

      <LatestPhotos projectId={projectId} />
      <TaskList projectId={projectId} />
    </div>
  );
}

function LatestPhotos({ projectId }) {
  const { data, isLoading } = usePortalPhotos(projectId, { page: 1, limit: LATEST_PHOTOS });
  const photos = data?.photos ?? [];

  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-text">Ảnh công trình mới nhất</h2>
        {data?.total > photos.length && (
          <Link to={`/portal/p/${projectId}/photos`} className="flex min-h-11 items-center gap-1 text-sm font-medium text-brand-text md:min-h-0">
            Xem tất cả {data.total} ảnh
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        )}
      </div>
      {isLoading ? (
        <SkeletonText lines={2} />
      ) : photos.length === 0 ? (
        <Card>
          <EmptyState
            icon={Camera}
            title="Chưa có ảnh"
            description="Ảnh hiện ở đây khi một hạng mục làm xong và được HouseF kiểm tra đạt."
          />
        </Card>
      ) : (
        <PhotoGrid photos={photos} />
      )}
    </section>
  );
}

function TaskList({ projectId }) {
  const [pageParam, setPage] = useSearchParamState('page', '1');
  const page = Number(pageParam) || 1;
  const { data, isLoading } = usePortalTasks(projectId, { page, limit: TASK_PAGE_SIZE });
  const tasks = data?.tasks ?? [];

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold text-text">Các hạng mục công việc</h2>
      <Card padded={false}>
        {isLoading ? (
          <SkeletonText lines={4} className="p-4" />
        ) : tasks.length === 0 ? (
          <p className="p-4 text-text-secondary">Chưa có hạng mục công việc nào.</p>
        ) : (
          <ul className="divide-y divide-border">
            {tasks.map((task) => {
              const s = PORTAL_TASK_STATUS[task.status] ?? PORTAL_TASK_STATUS.TODO;
              return (
                <li key={task.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-text">{task.title}</p>
                    <p className="text-sm text-text-secondary tabular-nums">
                      {task.status === 'DONE' && task.completedAt
                        ? `Xong ngày ${formatDateVN(task.completedAt)}`
                        : task.dueDate
                          ? `Dự kiến xong ${formatDateVN(task.dueDate)}`
                          : 'Chưa định ngày'}
                    </p>
                  </div>
                  <StatusBadge tone={s.tone}>{s.label}</StatusBadge>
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
