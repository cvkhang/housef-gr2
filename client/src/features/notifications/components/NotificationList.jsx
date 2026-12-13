import { useNavigate } from 'react-router-dom';
import { BellOff, CheckCheck } from 'lucide-react';
import Button from '../../../components/ui/Button';
import EmptyState from '../../../components/ui/EmptyState';
import { SkeletonText } from '../../../components/ui/Skeleton';
import { formatDateTimeVN } from '../../../lib/format';
import { useMarkAllRead, useMarkRead, useNotifications } from '../hooks/useNotifications';

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = (Date.now() - new Date(dateStr)) / 1000;
  if (diff < 60) return 'Vừa xong';
  if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
  return `${Math.floor(diff / 86400)} ngày trước`;
}

const linkOf = (notif) => {
  if (!notif.referenceId) return null;
  if (notif.referenceType === 'TASK') return `/tasks/${notif.referenceId}`;
  if (notif.referenceType === 'PROJECT') return `/projects/${notif.referenceId}`;
  return null;
};

// Dùng chung cho menu thông báo trên máy tính và trang Thông báo trên điện thoại.
export default function NotificationList({ onNavigate, maxHeight = '' }) {
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useNotifications();
  const { mutate: markRead } = useMarkRead();
  const { mutate: markAll, isPending: isMarkingAll } = useMarkAllRead();

  const notifications = data?.notifications ?? [];
  const unreadCount = data?.unreadCount ?? 0;

  const open = (notif) => {
    if (!notif.isRead) markRead(notif.id);
    const to = linkOf(notif);
    onNavigate?.();
    if (to) navigate(to);
  };

  return (
    <div>
      <div className="flex h-12 items-center justify-between gap-3 border-b border-border px-4">
        <p className="text-sm font-semibold text-text">
          Thông báo
          {unreadCount > 0 && <span className="ml-2 font-normal text-text-secondary tabular-nums">{unreadCount} chưa đọc</span>}
        </p>
        {unreadCount > 0 && (
          <Button variant="ghost" size="sm" icon={CheckCheck} loading={isMarkingAll} onClick={() => markAll()}>
            Đánh dấu đã đọc hết
          </Button>
        )}
      </div>

      <div className={`overflow-y-auto ${maxHeight}`}>
        {isLoading ? (
          <div className="flex flex-col gap-5 p-4">
            <SkeletonText lines={2} />
            <SkeletonText lines={2} />
            <SkeletonText lines={2} />
          </div>
        ) : isError ? (
          <EmptyState
            title="Không tải được thông báo"
            description="Kiểm tra kết nối mạng rồi thử lại."
            action={<Button variant="secondary" onClick={() => refetch()}>Thử lại</Button>}
          />
        ) : notifications.length === 0 ? (
          <EmptyState icon={BellOff} title="Chưa có thông báo" description="Khi có việc cần bạn xử lý, thông báo sẽ hiện ở đây." />
        ) : (
          <ul>
            {notifications.map((notif) => (
              <li key={notif.id} className="border-b border-border last:border-b-0">
                <button
                  type="button"
                  onClick={() => open(notif)}
                  className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors duration-150 ease-out hover:bg-subtle"
                >
                  <span
                    aria-hidden="true"
                    className={`mt-1.5 size-2 shrink-0 rounded-full ${notif.isRead ? 'bg-transparent' : 'bg-brand'}`}
                  />
                  <span className="min-w-0 flex-1">
                    <span className={`block text-sm ${notif.isRead ? 'text-text-secondary' : 'font-medium text-text'}`}>
                      {notif.message}
                    </span>
                    <span className="mt-1 block text-xs text-text-secondary" title={formatDateTimeVN(notif.createdAt)}>
                      {timeAgo(notif.createdAt)}
                      {!notif.isRead && <span className="sr-only">, chưa đọc</span>}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
