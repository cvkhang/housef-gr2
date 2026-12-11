import { useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Button from './Button';
import Textarea from './Textarea';
import { useFocusTrap, usePresence, useScrollLock } from './overlay-utils';

/**
 * DESIGN.md mục 6.6. Chỉ dùng để xác nhận hành động không hoàn tác được hoặc liên quan tới tiền.
 * - confirmLabel nói đúng việc sẽ xảy ra: "Duyệt phát sinh 12.500.000 ₫".
 * - requireReason: bắt buộc nhập lý do (dùng khi từ chối). onConfirm nhận lý do.
 */
export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Hủy',
  tone = 'primary',
  requireReason = false,
  reasonLabel = 'Lý do',
  reasonPlaceholder = 'Ví dụ: Đơn giá cao hơn báo giá ban đầu…',
  loading = false,
  children,
}) {
  const [mounted, visible] = usePresence(open, 150);
  if (!mounted) return null;
  return createPortal(
    <DialogBody
      visible={visible}
      onClose={onClose}
      onConfirm={onConfirm}
      title={title}
      description={description}
      confirmLabel={confirmLabel}
      cancelLabel={cancelLabel}
      tone={tone}
      requireReason={requireReason}
      reasonLabel={reasonLabel}
      reasonPlaceholder={reasonPlaceholder}
      loading={loading}
    >
      {children}
    </DialogBody>,
    document.body,
  );
}

function DialogBody({
  visible,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel,
  tone,
  requireReason,
  reasonLabel,
  reasonPlaceholder,
  loading,
  children,
}) {
  const ref = useRef(null);
  const titleId = useId();
  const descId = useId();
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState(null);

  const close = () => {
    if (!loading) onClose?.();
  };

  useFocusTrap(ref, true, close);
  useScrollLock(true);

  const submit = (event) => {
    event.preventDefault();
    if (requireReason && !reason.trim()) {
      setReasonError('Nhập lý do để bên kia biết cần sửa gì.');
      return;
    }
    onConfirm?.(requireReason ? reason.trim() : undefined);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <div
        aria-hidden="true"
        onClick={close}
        className={`absolute inset-0 bg-bg/70 transition-opacity duration-150 ease-out ${visible ? 'opacity-100' : 'opacity-0'}`}
      />
      <form
        ref={ref}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        noValidate
        onSubmit={submit}
        className={`relative w-full max-w-md rounded-md border border-border bg-surface p-6 shadow-overlay outline-none transition duration-150 ease-out ${visible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'}`}
      >
        <h2 id={titleId} className="text-lg font-semibold text-text">
          {title}
        </h2>
        {description && (
          <p id={descId} className="mt-2 text-sm text-text-secondary">
            {description}
          </p>
        )}
        {children && <div className="mt-4">{children}</div>}
        {requireReason && (
          <Textarea
            className="mt-4"
            label={reasonLabel}
            required
            rows={3}
            value={reason}
            data-autofocus
            onChange={(e) => {
              setReason(e.target.value);
              if (reasonError) setReasonError(null);
            }}
            placeholder={reasonPlaceholder}
            error={reasonError}
          />
        )}
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={close} disabled={loading} data-autofocus={!requireReason || undefined}>
            {cancelLabel}
          </Button>
          <Button type="submit" variant={tone === 'danger' ? 'danger' : 'primary'} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      </form>
    </div>
  );
}
