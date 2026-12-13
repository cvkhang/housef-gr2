import { NavLink } from 'react-router-dom';
import useAuthStore from '../../stores/useAuthStore';
import { visibleGroups } from './nav-items';

// DESIGN.md mục 5.1: rộng 240 px, thu gọn còn 64 px (chỉ icon, rê chuột hiện tên).
export default function Sidebar({ collapsed }) {
  const role = useAuthStore((state) => state.user?.role);
  const groups = visibleGroups(role);

  return (
    <aside
      className={`sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-border bg-surface md:flex ${collapsed ? 'w-16' : 'w-60'}`}
    >
      <div className={`flex h-14 shrink-0 items-center border-b border-border ${collapsed ? 'justify-center' : 'px-5'}`}>
        <span className="text-lg font-semibold text-text">{collapsed ? 'H' : 'HouseF'}</span>
      </div>

      <nav aria-label="Điều hướng chính" className="flex-1 overflow-y-auto px-2 py-3">
        {groups.map((group, index) => (
          <div key={group.label ?? index} className={index > 0 ? 'mt-4' : ''}>
            {group.label &&
              (collapsed ? (
                <div aria-hidden="true" className="mx-3 mb-2 border-t border-border" />
              ) : (
                <p className="mb-1 px-3 text-xs font-medium text-text-secondary">{group.label}</p>
              ))}
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    title={collapsed ? item.label : undefined}
                    aria-label={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      [
                        'flex h-9 items-center gap-3 rounded-md text-sm transition-colors duration-150 ease-out',
                        collapsed ? 'justify-center' : 'px-3',
                        isActive
                          ? 'bg-brand-soft font-medium text-brand-text'
                          : 'text-text-secondary hover:bg-subtle hover:text-text',
                      ].join(' ')
                    }
                  >
                    <item.icon size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}
