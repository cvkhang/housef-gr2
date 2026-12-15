import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import Button from './Button';
import { useFocusTrap, useScrollLock } from './overlay-utils';

/**
 * Xem ảnh phóng to (DESIGN.md mục 5.4: bấm ảnh công trình thì phóng to).
 * images: [{ src, alt, caption? }]. index: ảnh đang xem, null là đóng.
 * Phím mũi tên trái/phải chuyển ảnh, Esc đóng.
 */
export default function ImageViewer({ images, index, onChange, onClose }) {
  if (index === null || index === undefined || !images[index]) return null;
  return createPortal(<ViewerBody images={images} index={index} onChange={onChange} onClose={onClose} />, document.body);
}

function ViewerBody({ images, index, onChange, onClose }) {
  const ref = useRef(null);
  useFocusTrap(ref, true, onClose);
  useScrollLock(true);
  const image = images[index];
  const hasPrev = index > 0;
  const hasNext = index < images.length - 1;

  const onKeyDown = (event) => {
    if (event.key === 'ArrowLeft' && hasPrev) onChange(index - 1);
    else if (event.key === 'ArrowRight' && hasNext) onChange(index + 1);
  };

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label="Xem ảnh"
      tabIndex={-1}
      onKeyDown={onKeyDown}
      className="fixed inset-0 z-50 flex flex-col bg-bg outline-none"
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <p className="text-sm text-text-secondary tabular-nums">
          {index + 1}/{images.length}
        </p>
        <Button variant="ghost" icon={X} aria-label="Đóng" onClick={onClose} data-autofocus />
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2">
        <img src={image.src} alt={image.alt} className="max-h-full max-w-full object-contain" />
        {hasPrev && (
          <Button
            variant="secondary"
            icon={ChevronLeft}
            aria-label="Ảnh trước"
            onClick={() => onChange(index - 1)}
            className="absolute top-1/2 left-2 -translate-y-1/2"
          />
        )}
        {hasNext && (
          <Button
            variant="secondary"
            icon={ChevronRight}
            aria-label="Ảnh sau"
            onClick={() => onChange(index + 1)}
            className="absolute top-1/2 right-2 -translate-y-1/2"
          />
        )}
      </div>
      {image.caption && <p className="px-4 py-3 text-center text-base text-text">{image.caption}</p>}
    </div>
  );
}
