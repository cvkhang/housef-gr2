import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from './Button';

// Phân trang dưới bảng. page bắt đầu từ 1.
export default function Pagination({ page, totalPages, total, onChange, className = '' }) {
  if (!totalPages || totalPages <= 1) return null;
  return (
    <nav aria-label="Phân trang" className={`flex items-center justify-between gap-3 pt-3 ${className}`}>
      <p className="text-sm text-text-secondary tabular-nums">
        Trang {page}/{totalPages}
        {total !== undefined && <> · {total} mục</>}
      </p>
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" icon={ChevronLeft} disabled={page <= 1} onClick={() => onChange(page - 1)}>
          Trước
        </Button>
        <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
          Sau
          <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}
