import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1').replace(/\/api\/v1\/?$/, '');
const HEALTH_URL = `${API_BASE}/api/v1/health`;
const RETRY_INTERVAL_MS = 4000;

export default function ServerWakeup({ children }) {
  const [status, setStatus] = useState('checking'); 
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

  if (status === 'ready') return children;

  return (
    <div role="status" className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-bg px-6 text-center">
      <Loader2 size={24} strokeWidth={1.75} aria-hidden="true" className="animate-spin text-text-tertiary" />
      <p className="text-lg font-semibold text-text">
        {status === 'checking' ? 'Đang kết nối máy chủ' : 'Máy chủ đang khởi động'}
      </p>
      <p className="max-w-xs text-sm text-text-secondary">
        {status === 'checking'
          ? 'Vui lòng chờ trong giây lát.'
          : 'Máy chủ miễn phí tự ngủ khi lâu không dùng. Lần mở đầu tiên mất khoảng 30–60 giây.'}
      </p>
      {status === 'waking' && elapsed > 0 && (
        <p className="text-xs text-text-secondary tabular-nums">Đã chờ {elapsed} giây</p>
      )}
    </div>
  );
}
