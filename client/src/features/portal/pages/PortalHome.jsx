import { Navigate } from 'react-router-dom';
import { FolderOpen } from 'lucide-react';
import Button from '../../../components/ui/Button';
import EmptyState from '../../../components/ui/EmptyState';
import { SkeletonText } from '../../../components/ui/Skeleton';
import { usePortalProjects } from '../hooks/usePortal';

// Vào cổng thì mở thẳng dự án mới nhất; khách có nhiều dự án đổi ở thanh trên.
export default function PortalHome() {
  const { data: projects, isLoading, isError, refetch } = usePortalProjects();

  if (isLoading) return <SkeletonText lines={4} />;
  if (isError) {
    return (
      <EmptyState
        icon={FolderOpen}
        title="Chưa tải được dự án"
        description="Kiểm tra kết nối mạng rồi thử lại."
        action={<Button variant="secondary" onClick={() => refetch()}>Thử lại</Button>}
      />
    );
  }
  if (projects.length === 0) {
    return (
      <EmptyState
        icon={FolderOpen}
        title="Chưa có dự án nào"
        description="Khi HouseF gắn dự án vào tài khoản của bạn, tiến độ và ảnh công trình sẽ hiện ở đây."
      />
    );
  }
  return <Navigate to={`/portal/p/${projects[0].id}`} replace />;
}
