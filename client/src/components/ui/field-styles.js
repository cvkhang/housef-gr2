// Lớp dùng chung cho input, select, textarea.
export const controlClass = (invalid, extra = '') =>
  [
    'w-full rounded-md border bg-surface text-text placeholder:text-text-tertiary',
    'text-base md:text-sm',
    'transition-colors duration-150 ease-out',
    'focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
    'disabled:cursor-not-allowed disabled:bg-subtle disabled:text-text-secondary',
    invalid ? 'border-danger focus:border-danger' : 'border-border-input focus:border-brand',
    extra,
  ].join(' ');
