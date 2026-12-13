import { Suspense, useState } from 'react';
import { Outlet } from 'react-router-dom';
import MobileNav from './mobile-nav';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const STORAGE_KEY = 'housef-sidebar-collapsed';

// Máy tính bảng (768–1023 px) mặc định thu gọn sidebar (DESIGN.md mục 5.2).
const initialCollapsed = () => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved !== null) return saved === 'true';
  return !window.matchMedia('(min-width: 1024px)').matches;
};

export default function AppShell() {
  const [collapsed, setCollapsed] = useState(initialCollapsed);

  const toggleSidebar = () => {
    localStorage.setItem(STORAGE_KEY, String(!collapsed));
    setCollapsed(!collapsed);
  };

  return (
    <div className="flex min-h-dvh bg-bg text-text">
      <Sidebar collapsed={collapsed} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar collapsed={collapsed} onToggleSidebar={toggleSidebar} />
        {/* Chừa chỗ cho thanh điều hướng dưới đáy trên điện thoại */}
        <main className="flex-1 px-4 pt-4 pb-[calc(5rem+env(safe-area-inset-bottom))] md:p-6">
          {/* Giữ sidebar, thanh trên khi trang con đang tải */}
          <Suspense fallback={null}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
