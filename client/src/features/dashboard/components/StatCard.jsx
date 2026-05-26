import { ArrowUp, ArrowDown, Minus } from 'lucide-react';

/**
 * Metric card hiển thị một con số thống kê + icon + nhãn + trend.
 * @param {ReactNode} icon - Icon component
 * @param {string|number} value - Giá trị chính
 * @param {string} label - Nhãn mô tả
 * @param {'up'|'down'|'neutral'} trend - Chiều xu hướng
 * @param {string} trendLabel - Mô tả xu hướng (VD: "+5 tuần này")
 * @param {'default'|'primary'|'error'|'success'} variant
 * @param {boolean} highlight - Thêm border highlight
 */
export default function StatCard({ icon: Icon, value, label, trend, trendLabel, variant = 'default', highlight = false, onClick }) {
  const valueColors = {
    default: 'text-on-surface',
    primary: 'text-primary',
    error: 'text-error',
    success: 'text-success',
  };
  const trendColors = {
    up: 'text-success',
    down: 'text-error',
    neutral: 'text-on-surface-variant',
  };
  const TrendIcon = trend === 'up' ? ArrowUp : trend === 'down' ? ArrowDown : Minus;

  return (
    <div
      onClick={onClick}
      className={`relative bg-surface-container-low p-8 border-r border-outline-variant/10 hover:bg-surface-container-high transition-colors duration-200 ${onClick ? 'cursor-pointer group' : ''} ${highlight ? 'outline outline-1 outline-primary/20' : ''}`}
    >
      {highlight && <div className="absolute inset-0 border border-primary/20 pointer-events-none" />}

      <div className="flex items-center justify-between mb-4">
        <p className="text-[0.6875rem] font-bold text-on-surface-variant uppercase tracking-widest">{label}</p>
        {Icon && <Icon size={18} className={`${valueColors[variant] || 'text-on-surface-variant'} opacity-60`} />}
      </div>

      <div className="flex items-end justify-between">
        <span className={`text-5xl font-light tracking-tighter ${valueColors[variant] || 'text-on-surface'}`}>
          {typeof value === 'number' ? String(value).padStart(2, '0') : value}
        </span>
        {trend && trendLabel && (
          <div className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider ${trendColors[trend]}`}>
            <TrendIcon size={12} />
            <span>{trendLabel}</span>
          </div>
        )}
      </div>
    </div>
  );
}
