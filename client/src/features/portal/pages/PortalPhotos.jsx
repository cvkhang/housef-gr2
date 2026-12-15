import { useParams } from 'react-router-dom';
import { Camera } from 'lucide-react';
import Card from '../../../components/ui/Card';
import EmptyState from '../../../components/ui/EmptyState';
import Pagination from '../../../components/ui/Pagination';
import { SkeletonText } from '../../../components/ui/Skeleton';
import useSearchParamState from '../../../lib/use-search-param-state';
import PhotoGrid from '../components/PhotoGrid';
import { usePortalPhotos } from '../hooks/usePortal';

const PAGE_SIZE = 24;

export default function PortalPhotos() {
  const { projectId } = useParams();
  const [pageParam, setPage] = useSearchParamState('page', '1');
  const page = Number(pageParam) || 1;
  const { data, isLoading, isError } = usePortalPhotos(projectId, { page, limit: PAGE_SIZE });
  const photos = data?.photos ?? [];

  return (
    <div>
      <h1 className="text-xl font-semibold text-text md:text-2xl">Ảnh công trình</h1>
      <p className="mt-1 mb-4 text-text-secondary">Ảnh các hạng mục đã làm xong và được HouseF kiểm tra đạt, mới nhất ở trên.</p>
      {isLoading ? (
        <SkeletonText lines={4} />
      ) : isError ? (
        <Card>
          <EmptyState icon={Camera} title="Chưa tải được ảnh" description="Kiểm tra kết nối mạng rồi tải lại trang." />
        </Card>
      ) : photos.length === 0 ? (
        <Card>
          <EmptyState icon={Camera} title="Chưa có ảnh" description="Ảnh hiện ở đây khi một hạng mục làm xong và được HouseF kiểm tra đạt." />
        </Card>
      ) : (
        <PhotoGrid photos={photos} />
      )}
      <Pagination page={page} totalPages={data?.totalPages} total={data?.total} onChange={(p) => setPage(String(p))} />
    </div>
  );
}
