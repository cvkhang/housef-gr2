import { useState, useRef, useEffect } from 'react';
import { 
  Bell, 
  CheckCheck, 
  BellOff, 
  ClipboardList, 
  RefreshCw, 
  Camera, 
  CheckCircle, 
  MessageSquare 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotifications, useMarkRead, useMarkAllRead } from '../hooks/useNotifications';

const TYPE_CONFIG = {
  TASK_ASSIGNED: { icon: ClipboardList, color: 'text-info' },
  TASK_STATUS_CHANGED: { icon: RefreshCw, color: 'text-warning' },
  EVIDENCE_UPLOADED: { icon: Camera, color: 'text-success' },
  REVIEW_SUBMITTED: { icon: CheckCircle, color: 'text-success' },
  COMMENT_ADDED: { icon: MessageSquare, color: 'text-primary' },
};

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = (Date.now() - new Date(dateStr)) / 1000;
  if (diff < 60) return 'Vừa xong';
  if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
  return `${Math.floor(diff / 86400)} ngày trước`;
}

export default function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  const { data, isLoading } = useNotifications();
  const { mutate: markRead } = useMarkRead();
  const { mutate: markAll, isPending: isMarkingAll } = useMarkAllRead();

  const notifications = data?.notifications || [];
  const unreadCount = data?.unreadCount || 0;

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleItemClick = (notif) => {
    if (!notif.isRead) markRead(notif.id);
    setOpen(false);
    
    if (notif.referenceType === 'TASK' && notif.referenceId) {
      navigate(`/tasks/${notif.referenceId}`);
    } else if (notif.referenceType === 'PROJECT' && notif.referenceId) {
      navigate(`/projects/${notif.referenceId}`);
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        className="relative p-1 text-on-surface-variant hover:text-primary transition-colors cursor-pointer group"
        aria-label="Thông báo"
      >
        <Bell size={20} className="group-hover:scale-110 transition-transform" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 bg-error text-white text-[9px] font-bold rounded-full flex items-center justify-center px-0.5 leading-none">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-10 w-96 bg-surface-container-low border border-outline-variant/15 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/10">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-on-surface">Thông báo</h3>
              {unreadCount > 0 && (
                <span className="bg-primary/15 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {unreadCount} mới
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={() => markAll()}
                disabled={isMarkingAll}
                className="flex items-center gap-1.5 text-[10px] font-bold text-primary hover:text-primary/70 uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
              >
                <CheckCheck size={13} />
                Đánh dấu tất cả
              </button>
            )}
          </div>

          <div className="max-h-[400px] overflow-y-auto no-scrollbar">
            {isLoading ? (
              <div className="p-8 space-y-4">
                {Array(3).fill(0).map((_, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-8 h-8 bg-surface-container-high animate-pulse rounded-sm shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-surface-container-high animate-pulse w-3/4 rounded" />
                      <div className="h-3 bg-surface-container-high animate-pulse w-1/2 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : notifications.length === 0 ? (
              <div className="py-14 flex flex-col items-center gap-3 text-on-surface-variant">
                <BellOff size={28} className="opacity-40" />
                <p className="text-sm font-medium">Không có thông báo nào</p>
              </div>
            ) : (
              notifications.map(notif => (
                <button
                  key={notif.id}
                  onClick={() => handleItemClick(notif)}
                  className={`w-full flex items-start gap-4 px-5 py-4 text-left hover:bg-surface-container transition-colors border-b border-outline-variant/5 last:border-0 ${
                    !notif.isRead ? 'bg-primary/5' : ''
                  }`}
                >
                  <div className="shrink-0 mt-0.5">
                    {(() => {
                      const config = TYPE_CONFIG[notif.type] || { icon: Bell, color: 'text-primary' };
                      const Icon = config.icon;
                      return <Icon size={20} className={config.color} />;
                    })()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm leading-snug ${!notif.isRead ? 'font-bold text-on-surface' : 'font-medium text-on-surface/80'}`}>
                      {notif.message}
                    </p>
                    <p className="text-[10px] text-on-surface-variant mt-1.5 uppercase tracking-wider font-bold">
                      {timeAgo(notif.createdAt)}
                    </p>
                  </div>
                  {!notif.isRead && (
                    <div className="w-2 h-2 bg-primary rounded-full shrink-0 mt-1.5" />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
