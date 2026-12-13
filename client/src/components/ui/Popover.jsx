import { useEffect, useRef, useState } from 'react';

/**
 * Lớp nổi gắn với một nút (menu xổ, thông báo). Bấm ra ngoài hoặc Esc thì đóng.
 * trigger: ({ open, toggle, props }) => node — rải `props` lên nút mở.
 * children: ({ close }) => node
 */
export default function Popover({ trigger, children, align = 'right', className = 'w-72' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handlePointer = (event) => {
      if (!ref.current?.contains(event.target)) setOpen(false);
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div ref={ref} className="relative">
      {trigger({
        open,
        toggle: () => setOpen((o) => !o),
        props: { 'aria-expanded': open, 'aria-haspopup': true, onClick: () => setOpen((o) => !o) },
      })}
      {open && (
        <div
          className={`absolute top-full z-40 mt-2 rounded-md border border-border bg-surface shadow-overlay ${align === 'right' ? 'right-0' : 'left-0'} ${className}`}
        >
          {children({ close })}
        </div>
      )}
    </div>
  );
}
