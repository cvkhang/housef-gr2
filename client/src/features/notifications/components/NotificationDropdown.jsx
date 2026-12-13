import { Bell } from 'lucide-react';
import Button from '../../../components/ui/Button';
import Popover from '../../../components/ui/Popover';
import { useNotifications } from '../hooks/useNotifications';
import NotificationList from './NotificationList';

export default function NotificationDropdown() {
  const { data } = useNotifications();
  const unread = data?.unreadCount ?? 0;

  return (
    <Popover
      className="w-96"
      trigger={({ props }) => (
        <span className="relative inline-flex">
          <Button
            variant="ghost"
            icon={Bell}
            aria-label={unread > 0 ? `Thông báo, ${unread} chưa đọc` : 'Thông báo'}
            title="Thông báo"
            {...props}
          />
          {unread > 0 && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0.5 right-0.5 min-w-4 rounded-sm bg-danger px-1 text-center text-xs leading-4 font-medium text-on-brand tabular-nums"
            >
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </span>
      )}
    >
      {({ close }) => <NotificationList onNavigate={close} maxHeight="max-h-96" />}
    </Popover>
  );
}
