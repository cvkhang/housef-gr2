import { NavLink } from 'react-router-dom';
import useAuthStore from '../../stores/useAuthStore';
import { 
  LayoutDashboard, 
  FolderOpen, 
  ListTodo, 
  Users,
  Activity,
  Settings,
  BarChart2
} from 'lucide-react';

export default function Sidebar({ isOpen }) {
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'ADMIN';

  const navItems = [
    { name: 'Tổng Quan', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Dự Án', path: '/projects', icon: FolderOpen },
    { name: 'Công Việc', path: '/tasks', icon: ListTodo },
    ...(isAdmin ? [{ name: 'Người dùng', path: '/users', icon: Users }] : []),
    ...(['ADMIN', 'BOD', 'MANAGER'].includes(user?.role) ? [
      { name: 'Báo cáo KPI', path: '/reports', icon: BarChart2 },
      { name: 'Nhật ký', path: '/activity-log', icon: Activity }
    ] : []),
    { name: 'Cài đặt', path: '/settings', icon: Settings },
  ];

  return (
    <aside className={`fixed left-0 top-0 h-screen ${isOpen ? 'w-64' : 'w-20'} z-40 bg-surface flex flex-col py-12 space-y-8 border-r border-outline-variant/15 transition-all duration-300`}>
      <div className={`px-4 flex flex-col ${isOpen ? 'items-start px-8' : 'items-center'} overflow-hidden whitespace-nowrap`}>
        {isOpen ? (
          <>
            <h1 className="text-primary font-black text-lg uppercase tracking-tighter">Housef</h1>
            <p className="text-on-surface-variant text-[10px] uppercase tracking-[0.2em] mt-1">Design Studio</p>
          </>
        ) : (
          <h1 className="text-primary font-black text-2xl uppercase tracking-tighter" title="Housef Design Studio">H</h1>
        )}
      </div>

      <nav className="flex-1 space-y-2 overflow-x-hidden flex flex-col">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center ${isOpen ? 'justify-start px-4 space-x-4' : 'justify-center mx-auto px-0 w-12 rounded'} py-3 cubic-transition font-manrope text-sm font-medium tracking-wide uppercase whitespace-nowrap ${
                isActive
                  ? `text-primary font-bold ${isOpen ? 'border-r-2 border-primary bg-surface-container-highest/30' : 'bg-surface-container-highest/50'}`
                  : 'text-on-surface-variant opacity-60 hover:opacity-100 hover:bg-surface-container-highest'
              }`
            }
            title={!isOpen ? item.name : undefined}
          >
            {({ isActive }) => (
              <>
                <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} className="shrink-0" />
                {isOpen && <span>{item.name}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

