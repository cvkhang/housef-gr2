import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, LogOut } from 'lucide-react';
import { visibleGroups } from '../../../app/layouts/nav-items';
import Avatar from '../../../components/ui/Avatar';
import Button from '../../../components/ui/Button';
import { BRANCH_LABELS, DEPARTMENT_LABELS, USER_ROLE_LABELS } from '../../../lib/constants';
import useAuthStore from '../../../stores/useAuthStore';
import useThemeStore from '../../../stores/useThemeStore';
import ChangePasswordForm from '../components/ChangePasswordForm';

function InfoRow({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex justify-between gap-4 py-3">
      <dt className="text-text-secondary">{label}</dt>
      <dd className="text-right text-text">{value}</dd>
    </div>
  );
}

export default function AccountPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const groups = visibleGroups(user?.role);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="mx-auto flex max-w-240 flex-col gap-6">
      <div className="flex items-center gap-4">
        <Avatar name={user?.fullName} src={user?.avatarUrl} size="xl" />
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold text-text md:text-2xl">{user?.fullName}</h1>
          <p className="text-sm text-text-secondary">{USER_ROLE_LABELS[user?.role] ?? user?.role}</p>
        </div>
      </div>

      <section className="rounded-md border border-border bg-surface px-4">
        <dl className="divide-y divide-border text-sm">
          <InfoRow label="Email" value={user?.email} />
          <InfoRow label="Phòng ban" value={DEPARTMENT_LABELS[user?.department]} />
          <InfoRow label="Chi nhánh" value={BRANCH_LABELS[user?.branch]} />
        </dl>
      </section>

      <section className="rounded-md border border-border bg-surface p-4">
        <h2 className="text-lg font-semibold text-text">Giao diện</h2>
        <div role="radiogroup" aria-label="Giao diện" className="mt-3 grid grid-cols-2 gap-2">
          {[
            { value: 'light', label: 'Sáng' },
            { value: 'dark', label: 'Tối' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={theme === opt.value}
              onClick={() => setTheme(opt.value)}
              className={`h-11 rounded-md border text-sm font-medium md:h-9 ${
                theme === opt.value
                  ? 'border-brand bg-brand-soft text-brand-text'
                  : 'border-border-strong text-text hover:bg-subtle'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-md border border-border bg-surface p-4">
        <h2 className="mb-3 text-lg font-semibold text-text">Đổi mật khẩu</h2>
        <ChangePasswordForm />
      </section>

      {/* Trên điện thoại không có sidebar: liệt kê các mục còn lại để không mất chức năng. */}
      <section className="rounded-md border border-border bg-surface md:hidden">
        <h2 className="px-4 pt-4 pb-2 text-lg font-semibold text-text">Các mục khác</h2>
        <ul>
          {groups
            .flatMap((g) => g.items)
            .map((item) => (
              <li key={item.to} className="border-t border-border">
                <Link to={item.to} className="flex h-12 items-center gap-3 px-4 text-base text-text">
                  <item.icon size={20} strokeWidth={1.75} aria-hidden="true" className="text-text-secondary" />
                  <span className="flex-1">{item.label}</span>
                  <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" className="text-text-tertiary" />
                </Link>
              </li>
            ))}
        </ul>
      </section>

      <div>
        <Button variant="secondary" icon={LogOut} onClick={handleLogout} className="w-full md:w-auto">
          Đăng xuất
        </Button>
      </div>
    </div>
  );
}
