import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import useAuthStore from '../../../stores/useAuthStore';
import ChangePasswordForm from '../../account/components/ChangePasswordForm';

// Lần đăng nhập đầu: khách đang dùng mật khẩu tạm quản lý gửi qua tin nhắn nên phải đổi
// trước khi xem cổng (API cổng cũng chặn cho tới khi đổi).
export default function PortalChangePassword() {
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-bg px-4 py-12">
      <div className="w-full max-w-sm">
        <p className="mb-8 text-center text-2xl font-semibold text-text">HouseF</p>
        <div className="rounded-md border border-border bg-surface p-6">
          <h1 className="text-lg font-semibold text-text">Đặt mật khẩu của bạn</h1>
          <p className="mt-1 mb-6 text-text-secondary">
            Bạn đang dùng mật khẩu tạm. Đặt mật khẩu mới để xem tiến độ và ảnh công trình.
          </p>
          <ChangePasswordForm
            currentLabel="Mật khẩu tạm"
            submitLabel="Lưu mật khẩu và vào trang dự án"
            onDone={() => navigate('/portal', { replace: true })}
          />
        </div>
        <Button
          variant="ghost"
          className="mt-4 w-full"
          onClick={() => {
            logout();
            navigate('/login');
          }}
        >
          Đăng xuất
        </Button>
      </div>
    </div>
  );
}
