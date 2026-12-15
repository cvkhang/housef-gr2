import { Suspense } from 'react';
import { NavLink, Outlet, useNavigate, useParams } from 'react-router-dom';
import { Camera, ClipboardList, FileCheck, ShieldCheck, UserRound, Wallet } from 'lucide-react';
import Select from '../../../components/ui/Select';
import { usePortalProject, usePortalProjects } from '../hooks/usePortal';

// DESIGN.md mục 5.4: không có sidebar. Thanh trên: tên công ty, dự án (đổi được nếu khách
// có nhiều dự án), tài khoản. Điện thoại: thanh điều hướng dưới đáy.
export default function PortalShell() {
  const { projectId } = useParams();
  const { data: projects = [] } = usePortalProjects();
  const navigate = useNavigate();
  const currentId = projectId ?? (projects[0] ? String(projects[0].id) : null);
  const current = projects.find((p) => String(p.id) === currentId);
  const { data: overview } = usePortalProject(currentId);
  const pending = (overview?.pendingChangeOrders ?? 0) + (overview?.pendingDesigns ?? 0) + (overview?.pendingAcceptances ?? 0);

  const nav = [
    currentId && { to: `/portal/p/${currentId}`, label: 'Tiến độ', icon: ClipboardList, end: true },
    currentId && { to: `/portal/p/${currentId}/approvals`, label: 'Cần duyệt', icon: FileCheck, badge: pending },
    currentId && { to: '/portal/p/' + currentId + '/payments', label: 'Thanh toán', icon: Wallet },
    currentId && { to: '/portal/p/' + currentId + '/warranty', label: 'Bảo hành', icon: ShieldCheck },
  ].filter(Boolean);

  return (
    <div className="flex min-h-dvh flex-col bg-bg text-base text-text">
      <header className="sticky top-0 z-30 border-b border-border bg-surface">
        <div className="mx-auto flex h-14 max-w-300 items-center gap-4 px-4 md:px-6">
          <span className="shrink-0 text-lg font-semibold text-text">HouseF</span>
          {projects.length > 1 ? (
            <Select
              aria-label="Chọn dự án"
              value={currentId ?? ''}
              onChange={(e) => navigate(`/portal/p/${e.target.value}`)}
              options={projects.map((p) => ({ value: String(p.id), label: p.name }))}
              className="min-w-0 flex-1 md:max-w-80 md:flex-none"
            />
          ) : (
            <span className="min-w-0 truncate text-sm text-text-secondary">{current?.name}</span>
          )}
          <nav aria-label="Cổng khách hàng" className="ml-auto hidden gap-1 md:flex">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex h-9 items-center gap-2 rounded-md px-3 text-sm ${
                    isActive ? 'bg-brand-soft font-medium text-brand-text' : 'text-text-secondary hover:bg-subtle hover:text-text'
                  }`
                }
              >
                <item.icon size={16} strokeWidth={1.75} aria-hidden="true" />
                {item.label}
                {item.badge > 0 && <CountBadge count={item.badge} />}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-1 md:ml-0">
            {currentId && <NavLink aria-label="Ảnh công trình" title="Ảnh công trình" to={'/portal/p/' + currentId + '/photos'}
              className="flex size-11 items-center justify-center rounded-md text-text-secondary hover:bg-subtle md:size-9">
              <Camera size={20} aria-hidden="true" />
            </NavLink>}
            <NavLink aria-label="Tài khoản" title="Tài khoản" to="/portal/account"
              className="flex size-11 items-center justify-center rounded-md text-text-secondary hover:bg-subtle md:size-9">
              <UserRound size={20} aria-hidden="true" />
            </NavLink>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-300 flex-1 px-4 pt-4 pb-[calc(5rem+env(safe-area-inset-bottom))] md:px-6 md:pt-6 md:pb-10">
        <Suspense fallback={null}>
          <Outlet />
        </Suspense>
      </main>

      {nav.length > 0 && <nav
        aria-label="Điều hướng chính"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul className="grid h-14 grid-cols-4">
          {nav.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative flex h-full flex-col items-center justify-center gap-0.5 text-xs ${
                    isActive ? 'font-medium text-brand-text' : 'text-text-secondary'
                  }`
                }
              >
                <item.icon size={20} strokeWidth={1.75} aria-hidden="true" />
                <span>{item.label}</span>
                {item.badge > 0 && <CountBadge count={item.badge} className="absolute top-1 left-1/2 ml-1.5" />}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>}
    </div>
  );
}

function CountBadge({ count, className = '' }) {
  return (
    <span className={`min-w-4 rounded-sm bg-danger px-1 text-center text-xs leading-4 font-medium text-on-brand tabular-nums ${className}`}>
      {count > 9 ? '9+' : count}
      <span className="sr-only"> mục chờ duyệt</span>
    </span>
  );
}
