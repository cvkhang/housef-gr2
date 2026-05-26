

const SCORE_COLORS = (score) => {
  if (score >= 4.5) return { bar: 'bg-success', text: 'text-success', label: 'Xuất sắc' };
  if (score >= 3.5) return { bar: 'bg-primary', text: 'text-primary', label: 'Tốt' };
  if (score >= 2.5) return { bar: 'bg-warning', text: 'text-warning', label: 'Khá' };
  return { bar: 'bg-error', text: 'text-error', label: 'Cần cải thiện' };
};

export default function KpiBarChart({ items = [], maxScore = 5, title }) {
  if (!items.length) {
    return (
      <div className="py-10 text-center text-sm text-on-surface-variant italic">Chưa có dữ liệu KPI.</div>
    );
  }

  return (
    <div className="space-y-4">
      {title && <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-[0.2em] mb-6">{title}</p>}
      {items.map((item, idx) => {
        const score = item.score || 0;
        const pct = (score / maxScore) * 100;
        const { bar, text, label } = SCORE_COLORS(score);
        const itemKey = item.id || item.name || `kpi-${idx}`;

        return (
          <div key={itemKey} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                {item.avatarUrl || item.name ? (
                  <img
                    alt={item.name}
                    src={item.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name || 'U')}&background=c89f59&color=000`}
                    className="w-7 h-7 rounded-sm grayscale shrink-0"
                  />
                ) : null}
                <span className="text-sm font-medium text-on-surface truncate">{item.name}</span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className={`text-[10px] font-bold uppercase tracking-wider ${text}`}>{label}</span>
                <span className={`text-sm font-bold ${text}`}>{score.toFixed(1)}</span>
              </div>
            </div>
            <div className="h-1.5 w-full bg-surface-container-highest overflow-hidden">
              <div
                className={`h-full ${bar} transition-all duration-700`}
                style={{ width: `${pct}%` }}
              />
            </div>
            {item.details && (
              <p className="text-[10px] text-on-surface-variant">{item.details}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
