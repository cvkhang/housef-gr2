import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

// DESIGN.md mục 6.1
const VARIANTS = {
  primary: 'bg-brand text-on-brand hover:bg-brand-hover',
  secondary: 'bg-surface text-text border border-border-strong hover:bg-subtle',
  ghost: 'bg-transparent text-text-secondary hover:bg-subtle hover:text-text',
  danger: 'bg-danger text-on-brand hover:opacity-90',
};

// Cao 44 px trên điện thoại, 36 px từ 768 px trở lên.
// `sm` chỉ dùng cho nút trong bảng và thanh công cụ trên máy tính.
const SIZES = {
  sm: 'h-11 md:h-8 px-3 gap-1.5',
  md: 'h-11 md:h-9 px-4 gap-2',
  lg: 'h-11 px-5 gap-2',
};

const ICON_ONLY = {
  sm: 'h-11 w-11 md:h-8 md:w-8',
  md: 'h-11 w-11 md:h-9 md:w-9',
  lg: 'h-11 w-11',
};

const Button = forwardRef(function Button(
  {
    children,
    variant = 'primary',
    size = 'md',
    icon: Icon,
    loading = false,
    disabled = false,
    type = 'button',
    className = '',
    ...props
  },
  ref,
) {
  const iconOnly = !children && Icon;
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={[
        'inline-flex shrink-0 cursor-pointer select-none items-center justify-center rounded-md text-sm font-medium whitespace-nowrap',
        'transition-colors duration-150 ease-out',
        'disabled:cursor-not-allowed disabled:opacity-50',
        VARIANTS[variant] ?? VARIANTS.primary,
        iconOnly ? ICON_ONLY[size] ?? ICON_ONLY.md : SIZES[size] ?? SIZES.md,
        className,
      ].join(' ')}
      {...props}
    >
      {loading ? (
        <Loader2 size={16} strokeWidth={1.75} className="animate-spin" aria-hidden="true" />
      ) : (
        Icon && <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
      )}
      {children}
    </button>
  );
});

export default Button;
