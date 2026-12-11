import { Suspense, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AppShell() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <div className="flex bg-surface text-on-surface min-h-screen selection:bg-primary-dim selection:text-on-primary">
      {/* Fixed Sidebar */}
      <Sidebar isOpen={isSidebarOpen} />

      {/* Main Content Area */}
      <main className={`${isSidebarOpen ? 'ml-64' : 'ml-20'} flex flex-1 flex-col transition-all duration-300`}>
        {/* Sticky Topbar */}
        <Topbar onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} isSidebarOpen={isSidebarOpen} />

        {/* Scrollable Content */}
        <div className="p-12 max-w-[1600px] mx-auto w-full">
          {/* Giữ sidebar, topbar khi trang con đang tải */}
          <Suspense fallback={null}>
            <Outlet />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
