// Nhãn chung (không phải trạng thái). Trạng thái dùng StatusBadge.
// Giữ các variant cũ để trang GR2 chưa làm lại vẫn chạy.
const VARIANTS = {
  default: 'bg-subtle text-text-secondary',
  primary: 'bg-brand-soft text-brand-text',
  success: 'bg-success-soft text-success',
  error: 'bg-danger-soft text-danger',
  outline: 'border border-border-strong text-text-secondary',
};

export default function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span
      className={`inline-flex h-5.5 items-center gap-1 rounded-sm px-2 text-xs font-medium whitespace-nowrap ${VARIANTS[variant] ?? VARIANTS.default} ${className}`}
    >
      {children}
    </span>
  );
}
