// DESIGN.md mục 6.8: icon 24 px, không đặt trong vòng tròn màu; một tiêu đề, một câu giải thích, một nút.
export default function EmptyState({ icon: Icon, title, description, action, className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-2 px-6 py-12 text-center ${className}`}>
      {Icon && <Icon size={24} strokeWidth={1.75} aria-hidden="true" className="mb-1 text-text-tertiary" />}
      <p className="text-sm font-medium text-text">{title}</p>
      {description && <p className="max-w-sm text-sm text-text-secondary">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
