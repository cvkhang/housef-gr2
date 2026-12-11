import { useState, useEffect } from 'react';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1').replace(/\/api\/v1\/?$/, '');
const HEALTH_URL = `${API_BASE}/api/v1/health`;
const RETRY_INTERVAL_MS = 4000;

export default function ServerWakeup({ children }) {
  const [status, setStatus] = useState('checking'); 
  const [dots, setDots] = useState('');
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    let attempts = 0;
    let timer;
    const startTime = Date.now();

    const ping = async () => {
      try {
        const res = await fetch(HEALTH_URL, { signal: AbortSignal.timeout(5000) });
        if (res.ok) {
          setStatus('ready');
          return;
        }
      } catch {
        // Server chưa thức dậy: thử lại sau RETRY_INTERVAL_MS.
      }

      attempts++;
      if (attempts === 1) setStatus('waking');
      setElapsed(Math.round((Date.now() - startTime) / 1000));
      timer = setTimeout(ping, RETRY_INTERVAL_MS);
    };

    ping();
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (status === 'ready') return;
    const id = setInterval(() => setDots(d => d.length >= 3 ? '' : d + '.'), 500);
    return () => clearInterval(id);
  }, [status]);

  if (status === 'ready') return children;

  return (
    <div className="fixed inset-0 bg-surface flex flex-col items-center justify-center z-50 select-none">
      {/* Animated ring */}
      <div className="relative mb-12">
        <div className="w-20 h-20 rounded-full border border-white/5 absolute inset-0" />
        <div className="w-20 h-20 rounded-full border-t border-l border-primary animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
        </div>
      </div>

      <p className="text-[0.625rem] text-on-surface-variant uppercase tracking-[0.3em] font-bold mb-3">
        {status === 'checking' ? 'Đang kiểm tra kết nối' : 'Đang khởi động máy chủ'}
      </p>

      <h2 className="text-2xl font-bold text-on-surface mb-2 tracking-tight">
        {status === 'checking' ? `Kết nối${dots}` : `Vui lòng chờ${dots}`}
      </h2>

      <p className="text-sm text-on-surface-variant/60 max-w-xs text-center leading-relaxed">
        {status === 'checking'
          ? 'Đang thiết lập kết nối đến máy chủ...'
          : 'Máy chủ đang trong trạng thái ngủ đông. Quá trình này mất khoảng 30–60 giây.'}
      </p>

      {status === 'waking' && elapsed > 0 && (
        <p className="mt-6 text-xs text-on-surface-variant/40 font-mono tabular-nums">
          {elapsed}s
        </p>
      )}

      {status === 'waking' && (
        <div className="mt-12 flex flex-col items-center gap-2 opacity-40">
          <div className="flex gap-1.5">
            {[0, 1, 2, 3, 4].map(i => (
              <div
                key={i}
                className="w-1 bg-primary rounded-full animate-pulse"
                style={{
                  height: `${8 + Math.sin(i * 0.8) * 8}px`,
                  animationDelay: `${i * 150}ms`,
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
