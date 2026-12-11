import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { formatDateTimeVN } from '../../lib/format';
import { TONES } from './status-tones';

const ACTION_TEXT = {
  info: 'text-info',
  warning: 'text-warning',
  success: 'text-success',
  danger: 'text-danger',
};

/**
 * Lịch sử duyệt (DESIGN.md mục 6.7): ai, làm gì, lúc nào, ghi chú. Mới nhất ở trên.
 * items: [{ id, actor, role?, action, tone?, at, note? }]
 */
export default function ApprovalTimeline({ items = [], title = 'Lịch sử duyệt', className = '' }) {
  const sorted = [...items].sort((a, b) => new Date(b.at) - new Date(a.at));

  return (
    <section className={className} aria-label={title}>
      <h3 className="mb-3 text-sm font-semibold text-text">{title}</h3>
      {sorted.length === 0 ? (
        <p className="text-sm text-text-secondary">Chưa có thao tác nào.</p>
      ) : (
        <ol className="flex flex-col">
          {sorted.map((item, index) => {
            const tone = TONES[item.tone] ?? TONES.neutral;
            const last = index === sorted.length - 1;
            return (
              <li key={item.id ?? index} className="relative flex gap-3 pb-4 last:pb-0">
                {!last && <span aria-hidden="true" className="absolute top-4 bottom-0 left-1 w-px -translate-x-1/2 bg-border" />}
                <span aria-hidden="true" className={`relative mt-1.5 size-2 shrink-0 rounded-full ${tone.dot}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-text">
                    <span className="font-medium">{item.actor}</span>
                    {item.role && <span className="text-text-secondary"> · {item.role}</span>}{' '}
                    <span className={ACTION_TEXT[item.tone] ?? 'text-text-secondary'}>
                      {item.action}
                    </span>
                  </p>
                  <time
                    dateTime={new Date(item.at).toISOString()}
                    title={formatDateTimeVN(item.at)}
                    className="text-xs text-text-secondary"
                  >
                    {formatDistanceToNow(new Date(item.at), { addSuffix: true, locale: vi })}
                  </time>
                  {item.note && (
                    <p className="mt-1.5 rounded-md bg-subtle px-3 py-2 text-sm whitespace-pre-line text-text">
                      {item.note}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
