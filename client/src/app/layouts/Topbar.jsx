import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronRight, LogOut, Moon, PanelLeft, Search, Sun, UserRound } from 'lucide-react';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import Popover from '../../components/ui/Popover';
import NotificationDropdown from '../../features/notifications/components/NotificationDropdown';
import { USER_ROLE_LABELS } from '../../lib/constants';
import useAuthStore from '../../stores/useAuthStore';
import useThemeStore from '../../stores/useThemeStore';
import { SECTION_LABELS } from './nav-items';

const DETAIL_LABELS = { projects: 'Chi tiết dự án', tasks: 'Chi tiết công việc' };

// Đường dẫn tới trang hiện tại: "Dự án › Chi tiết dự án".
function Breadcrumb() {
  const { pathname } = useLocation();
  const [section, detail] = pathname.split('/').filter(Boolean);
  const label = SECTION_LABELS[section] ?? '';

  if (!detail || !DETAIL_LABELS[section]) {
    return <p className="truncate text-sm font-medium text-text">{label}</p>;
  }
  return (
    <nav aria-label="Vị trí trang" className="flex min-w-0 items-center gap-1.5 text-sm">
      <Link to={`/${section}`} className="shrink-0 text-text-secondary hover:text-text">
        {label}
      </Link>
      <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-text-tertiary" />
      <span aria-current="page" className="truncate font-medium text-text">
        {DETAIL_LABELS[section]}
      </span>
    </nav>
  );
}

// Tìm dự án theo tên: chuyển sang trang Dự án với ?search=.
function ProjectSearch() {
  const navigate = useNavigate();
  const [term, setTerm] = useState('');

  const submit = (event) => {
    event.preventDefault();
    const q = term.trim();
    navigate(q ? `/projects?search=${encodeURIComponent(q)}` : '/projects');
  };

  return (
    <form role="search" onSubmit={submit} className="relative hidden w-72 lg:block">
      <Search
        size={16}
        strokeWidth={1.75}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-text-tertiary"
      />
      <input
        type="search"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        aria-label="Tìm dự án theo tên"
        placeholder="Tìm dự án theo tên…"
        className="h-9 w-full rounded-md border border-border bg-bg pr-3 pl-9 text-sm text-text placeholder:text-text-tertiary focus:border-brand focus:outline-none"
      />
    </form>
  );
}

function AccountMenu() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const itemClass =
    'flex h-9 w-full items-center gap-2 rounded-md px-2 text-left text-sm text-text hover:bg-subtle transition-colors duration-150 ease-out';

  return (
    <Popover
      className="w-64"
      trigger={({ props }) => (
        <button
          type="button"
          aria-label="Tài khoản"
          className="flex h-9 items-center gap-2 rounded-md pr-2 pl-1 hover:bg-subtle"
          {...props}
        >
          <Avatar name={user?.fullName} src={user?.avatarUrl} />
          <span className="hidden max-w-40 truncate text-sm font-medium text-text lg:block">{user?.fullName}</span>
        </button>
      )}
    >
      {({ close }) => (
        <div>
          <div className="border-b border-border px-3 py-3">
            <p className="truncate text-sm font-medium text-text">{user?.fullName}</p>
            <p className="truncate text-xs text-text-secondary">
              {USER_ROLE_LABELS[user?.role] ?? user?.role} · {user?.email}
            </p>
          </div>
          <div className="flex flex-col p-1">
            <Link to="/account" onClick={close} className={itemClass}>
              <UserRound size={16} strokeWidth={1.75} aria-hidden="true" />
              Tài khoản
            </Link>
            <button type="button" onClick={toggleTheme} className={itemClass}>
              {theme === 'dark' ? (
                <Sun size={16} strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Moon size={16} strokeWidth={1.75} aria-hidden="true" />
              )}
              {theme === 'dark' ? 'Dùng giao diện sáng' : 'Dùng giao diện tối'}
            </button>
            <button type="button" onClick={handleLogout} className={itemClass}>
              <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
              Đăng xuất
            </button>
          </div>
        </div>
      )}
    </Popover>
  );
}

// DESIGN.md mục 5.1: cao 56 px; tên trang bên trái; tìm kiếm, thông báo, tài khoản bên phải.
export default function Topbar({ collapsed, onToggleSidebar }) {
  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b border-border bg-surface px-4 md:px-6">
      <div className="-ml-2 hidden md:block">
        <Button
          variant="ghost"
          icon={PanelLeft}
          onClick={onToggleSidebar}
          aria-label={collapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
          title={collapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
        />
      </div>
      <span className="text-base font-semibold text-text md:hidden">HouseF</span>
      <div className="min-w-0 flex-1">
        <div className="hidden md:block">
          <Breadcrumb />
        </div>
      </div>
      <ProjectSearch />
      <div className="hidden items-center gap-1 md:flex">
        <NotificationDropdown />
        <AccountMenu />
      </div>
    </header>
  );
}
