import { NavLink } from 'react-router-dom';
import { useNotifications } from '../../features/notifications/hooks/useNotifications';
import { MOBILE_NAV } from './nav-items';

// DESIGN.md mục 5.3: 4 mục, cao 56 px cộng khoảng an toàn của máy.
export default function MobileNav() {
  const { data } = useNotifications();
  const unread = data?.unreadCount ?? 0;

  return (
    <nav
      aria-label="Điều hướng chính"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid h-14 grid-cols-4">
        {MOBILE_NAV.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              className={({ isActive }) =>
                `relative flex h-full flex-col items-center justify-center gap-0.5 text-xs ${
                  isActive ? 'font-medium text-brand-text' : 'text-text-secondary'
                }`
              }
            >
              <item.icon size={20} strokeWidth={1.75} aria-hidden="true" />
              <span>{item.label}</span>
              {item.to === '/notifications' && unread > 0 && (
                <span className="absolute top-1 left-1/2 ml-1.5 min-w-4 rounded-sm bg-danger px-1 text-center text-xs leading-4 font-medium text-on-brand tabular-nums">
                  {unread > 9 ? '9+' : unread}
                  <span className="sr-only"> chưa đọc</span>
                </span>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
