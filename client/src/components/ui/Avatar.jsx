const SIZES = {
  sm: 'size-6 text-xs',
  md: 'size-8 text-xs',
  lg: 'size-10 text-sm',
  xl: 'size-16 text-lg',
};

const initialsOf = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

// Không có ảnh thì hiện chữ cái đầu của hai từ cuối trong tên (người Việt gọi theo tên cuối).
export default function Avatar({ src, name = '', size = 'md', className = '' }) {
  return (
    <span
      className={`inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full bg-subtle font-medium text-text-secondary ${SIZES[size] ?? SIZES.md} ${className}`}
    >
      {src ? <img src={src} alt={name} className="size-full object-cover" /> : <span aria-hidden="true">{initialsOf(name)}</span>}
      {!src && <span className="sr-only">{name}</span>}
    </span>
  );
}
