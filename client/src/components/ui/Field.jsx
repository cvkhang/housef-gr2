import { useId } from 'react';

// Khung chung cho ô nhập: nhãn ở trên, gợi ý, lỗi ở dưới (DESIGN.md mục 6.2).
export default function Field({ label, required, hint, error, id: idProp, className = '', children }) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-text">
          {label}
          {required && <span className="font-normal text-text-secondary"> (bắt buộc)</span>}
        </label>
      )}
      {children({ id, describedBy, invalid: Boolean(error) })}
      {error ? (
        <p id={errorId} className="text-xs text-danger">
          {error}
        </p>
      ) : (
        hint && (
          <p id={hintId} className="text-xs text-text-secondary">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
