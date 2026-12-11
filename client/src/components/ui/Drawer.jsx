import { useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import Button from './Button';
import ConfirmDialog from './ConfirmDialog';
import { useFocusTrap, usePresence, useScrollLock } from './overlay-utils';

const WIDTHS = {
  md: 'md:max-w-120', // form đơn giản
  lg: 'md:max-w-160', // phiếu có bảng con
};

/**
 * Panel trượt từ bên phải (DESIGN.md mục 6.5). Toàn màn hình dưới 768 px.
 * - status: StatusBadge đặt cạnh tiêu đề.
 * - footer: nút phụ rồi nút chính (nút chính đặt cuối, nằm bên phải).
 * - dirty: có thay đổi chưa lưu thì hỏi lại trước khi đóng.
 */
export default function Drawer({ open, onClose, title, description, status, size = 'md', footer, dirty = false, children }) {
  const [mounted, visible] = usePresence(open, 200);
  if (!mounted) return null;
  return createPortal(
    <DrawerPanel
      visible={visible}
      onClose={onClose}
      title={title}
      description={description}
      status={status}
      size={size}
      footer={footer}
      dirty={dirty}
    >
      {children}
    </DrawerPanel>,
    document.body,
  );
}

function DrawerPanel({ visible, onClose, title, description, status, size, footer, dirty, children }) {
  const ref = useRef(null);
  const titleId = useId();
  const [confirmingClose, setConfirmingClose] = useState(false);

  const requestClose = () => {
    if (dirty) setConfirmingClose(true);
    else onClose?.();
  };

  useFocusTrap(ref, !confirmingClose, requestClose);
  useScrollLock(true);

  return (
    <div className="fixed inset-0 z-40">
      <div
        aria-hidden="true"
        onClick={requestClose}
        className={`absolute inset-0 bg-bg/70 transition-opacity duration-200 ease-out ${visible ? 'opacity-100' : 'opacity-0'}`}
      />
      <section
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`absolute inset-y-0 right-0 flex w-full flex-col border-l border-border bg-surface shadow-overlay outline-none transition-transform duration-200 ease-out ${WIDTHS[size] ?? WIDTHS.md} ${visible ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <header className="flex shrink-0 items-start gap-3 border-b border-border px-4 py-3 md:px-6 md:py-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2 id={titleId} className="text-lg font-semibold text-text">
                {title}
              </h2>
              {status}
            </div>
            {description && <p className="mt-0.5 text-sm text-text-secondary">{description}</p>}
          </div>
          <Button variant="ghost" icon={X} onClick={requestClose} aria-label="Đóng" title="Đóng" className="-mr-2" />
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-6 md:py-6">{children}</div>

        {footer && (
          <footer className="flex shrink-0 flex-col-reverse gap-2 border-t border-border px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end md:px-6">
            {footer}
          </footer>
        )}
      </section>

      <ConfirmDialog
        open={confirmingClose}
        onClose={() => setConfirmingClose(false)}
        onConfirm={() => {
          setConfirmingClose(false);
          onClose?.();
        }}
        title="Bỏ thay đổi chưa lưu?"
        description="Các thay đổi trong panel này sẽ mất nếu đóng bây giờ."
        cancelLabel="Tiếp tục sửa"
        confirmLabel="Bỏ thay đổi"
        tone="danger"
      />
    </div>
  );
}
