import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import useAuthStore from '../../../stores/useAuthStore';
import ChangePasswordForm from '../../account/components/ChangePasswordForm';

export default function PortalAccount() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const handleLogout = () => {
    logout();
    // Máy dùng chung: không để lại dữ liệu dự án của khách trong bộ nhớ đệm.
    queryClient.clear();
    navigate('/login');
  };

  return (
    <div className="mx-auto flex max-w-160 flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-text md:text-2xl">{user?.fullName}</h1>
        <p className="mt-1 text-text-secondary">{user?.email}</p>
      </div>
      <Card>
        <h2 className="mb-3 text-lg font-semibold text-text">Đổi mật khẩu</h2>
        <ChangePasswordForm />
      </Card>
      <div>
        <Button variant="secondary" icon={LogOut} onClick={handleLogout} className="w-full md:w-auto">
          Đăng xuất
        </Button>
      </div>
    </div>
  );
}
