import { forwardRef, useLayoutEffect, useRef, useState } from 'react';
import Field from './Field';
import { controlClass } from './field-styles';

const group = (digits) => (digits ? digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '');
const toDisplay = (value) =>
  value === null || value === undefined || value === '' ? '' : group(String(Math.trunc(Number(value))));

/**
 * Ô nhập tiền (DESIGN.md mục 6.2): tự thêm dấu chấm nghìn khi gõ, "₫" bên phải,
 * căn phải, tabular-nums. `value` và `onChange` dùng số nguyên (hoặc null khi trống).
 */
const MoneyInput = forwardRef(function MoneyInput(
  { label, hint, error, required, value, onChange, id, className = '', ...props },
  forwardedRef,
) {
  const innerRef = useRef(null);
  const caretRef = useRef(null);
  const [lastValue, setLastValue] = useState(value);
  const [display, setDisplay] = useState(() => toDisplay(value));

  // Đồng bộ khi giá trị từ ngoài đổi (ví dụ reset form).
  if (value !== lastValue) {
    setLastValue(value);
    setDisplay(toDisplay(value));
  }

  useLayoutEffect(() => {
    if (caretRef.current === null || !innerRef.current) return;
    innerRef.current.setSelectionRange(caretRef.current, caretRef.current);
    caretRef.current = null;
  }, [display]);

  const setRefs = (node) => {
    innerRef.current = node;
    if (typeof forwardedRef === 'function') forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  };

  const handleChange = (event) => {
    const { value: raw, selectionStart } = event.target;
    // Giữ vị trí con trỏ: đếm số chữ số đứng trước con trỏ.
    const digitsBeforeCaret = raw.slice(0, selectionStart ?? raw.length).replace(/\D/g, '').length;
    const digits = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
    const next = group(digits);

    let caret = 0;
    let seen = 0;
    while (caret < next.length && seen < digitsBeforeCaret) {
      if (/\d/.test(next[caret])) seen += 1;
      caret += 1;
    }
    caretRef.current = caret;

    const numeric = digits ? Number(digits) : null;
    setDisplay(next);
    setLastValue(numeric);
    onChange?.(numeric);
  };

  return (
    <Field label={label} hint={hint} error={error} required={required} id={id} className={className}>
      {({ id: fieldId, describedBy, invalid }) => (
        <div className="relative">
          <input
            ref={setRefs}
            id={fieldId}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            required={required}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            value={display}
            onChange={handleChange}
            className={controlClass(invalid, 'h-11 md:h-9 pr-8 pl-3 text-right tabular-nums')}
            {...props}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-text-secondary"
          >
            ₫
          </span>
        </div>
      )}
    </Field>
  );
});

export default MoneyInput;
