import { TONES } from './status-tones';

/**
 * DESIGN.md mục 6.4. Luôn có chữ đi kèm, không bao giờ chỉ là chấm màu.
 *
 * <StatusBadge tone="warning">Chờ khách duyệt</StatusBadge>
 * Với trạng thái có sẵn: <StatusBadge tone={TASK_STATUS_TONES[s]}>{TASK_STATUS_LABELS[s]}</StatusBadge>
 */
export default function StatusBadge({ tone = 'neutral', children, className = '' }) {
  const t = TONES[tone] ?? TONES.neutral;
  return (
    <span
      className={`inline-flex h-5.5 max-w-full items-center gap-1.5 rounded-sm px-2 text-xs font-medium whitespace-nowrap ${t.box} ${className}`}
    >
      <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${t.dot}`} />
      <span className="truncate">{children}</span>
    </span>
  );
}
