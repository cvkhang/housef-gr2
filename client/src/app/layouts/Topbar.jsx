import { Search, LogOut, Menu, Sun, Moon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../../stores/useAuthStore';
import useThemeStore from '../../stores/useThemeStore';
import NotificationDropdown from '../../features/notifications/components/NotificationDropdown';

export default function Topbar({ onToggleSidebar, isSidebarOpen }) {
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  return (
    <header className="h-16 flex justify-between items-center px-10 w-full bg-surface z-50 sticky top-0 border-b border-outline-variant/15 shrink-0 transition-all duration-300">
      <div className="flex items-center flex-1">
        <button 
           onClick={onToggleSidebar}
           className="mr-6 text-on-surface-variant hover:text-primary transition-colors p-2"
           title={isSidebarOpen ? "Thu gọn menu" : "Mở rộng menu"}
        >
          <Menu size={20} />
        </button>
        <div className="relative w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-lg" size={18} />
          <input 
            className="w-full bg-surface-container-low border-none focus:ring-0 focus:bg-surface-bright text-sm text-on-surface pl-10 py-2 cubic-transition outline-none" 
            placeholder="Tìm kiếm dự án, công việc..." 
            type="text"
          />
        </div>
      </div>
        <div className="flex items-center space-x-6">
          <NotificationDropdown />

          <button
            onClick={toggleTheme}
            className="text-on-surface-variant hover:text-primary transition-colors p-2 cursor-pointer"
            title={theme === 'dark' ? 'Chuyển sang Light Mode' : 'Chuyển sang Dark Mode'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <div className="h-6 border-l border-outline-variant/20"></div>

          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm font-bold text-on-surface tracking-tight">{user?.fullName || 'System User'}</p>
              <p className="text-[10px] text-on-surface-variant uppercase tracking-wider">{user?.role || 'Guest'}</p>
            </div>
            <div className="w-10 h-10 bg-surface-container-highest overflow-hidden select-none">
              <img 
                alt="User Avatar" 
                className="w-full h-full object-cover" 
                src={user?.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName || 'U')}&background=c89f59&color=0e0e0e`}
              />
            </div>
            <button 
              onClick={handleLogout}
              className="text-on-surface-variant hover:text-error cubic-transition ml-2 cursor-pointer p-2"
              title="Đăng xuất"
            >
              <LogOut size={18} strokeWidth={2.5} />
            </button>
          </div>
        </div>
    </header>
  );
}

