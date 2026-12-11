import toast, { Toaster, ToastBar } from 'react-hot-toast';
import { AlertCircle, X } from 'lucide-react';

/**
 * Cấu hình toast chung (DESIGN.md mục 6.8), đặt một lần trong App.jsx.
 * Gọi bằng react-hot-toast như cũ: toast.success('Đã gửi khách duyệt'), toast.error('…').
 * - Máy tính: góc dưới bên phải. Điện thoại: phía trên thanh điều hướng dưới đáy.
 * - Tự tắt sau 4 giây; lỗi thì không tự tắt, có nút đóng.
 */
export default function AppToaster() {
  return (
    <Toaster
      position="bottom-right"
      gutter={8}
      containerClassName="toast-container"
      toastOptions={{
        duration: 4000,
        error: { duration: Infinity },
        className: 'toast',
        style: {
          background: 'var(--surface)',
          color: 'var(--text)',
          border: '1px solid var(--border)',
          borderRadius: '6px',
          boxShadow: 'var(--elevation-overlay)',
          fontSize: '14px',
          lineHeight: '20px',
          padding: '8px 12px',
          maxWidth: '420px',
        },
        success: { iconTheme: { primary: 'var(--success)', secondary: 'var(--surface)' } },
        loading: { iconTheme: { primary: 'var(--brand)', secondary: 'var(--border)' } },
      }}
    >
      {(t) => (
        <ToastBar
          toast={t}
          style={{
            ...t.style,
            animation: t.visible ? 'toast-in 200ms ease-out' : 'toast-out 150ms ease-out forwards',
          }}
        >
          {({ icon, message }) => (
            <>
              {t.type === 'error' ? <ErrorIcon /> : icon}
              {message}
              {t.type === 'error' && (
                <button
                  type="button"
                  onClick={() => toast.dismiss(t.id)}
                  aria-label="Đóng thông báo"
                  className="-mr-1 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-text-secondary hover:bg-subtle hover:text-text"
                >
                  <X size={16} strokeWidth={1.75} aria-hidden="true" />
                </button>
              )}
            </>
          )}
        </ToastBar>
      )}
    </Toaster>
  );
}

function ErrorIcon() {
  return <AlertCircle size={16} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-danger" />;
}
