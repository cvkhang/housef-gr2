import NotificationList from '../components/NotificationList';

export default function NotificationsPage() {
  return (
    <div className="mx-auto max-w-240">
      <div className="rounded-md border border-border bg-surface">
        <NotificationList />
      </div>
    </div>
  );
}
