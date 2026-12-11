import { forwardRef, useRef, useState } from 'react';
import { Calendar } from 'lucide-react';
import Field from './Field';
import { controlClass } from './field-styles';

const pad = (n) => String(n).padStart(2, '0');

// "2026-12-24" → "24/12/2026"
const isoToDisplay = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.slice(0, 10).split('-');
  return y && m && d ? `${d}/${m}/${y}` : '';
};

// "24/12/2026" → "2026-12-24", hoặc null nếu ngày không hợp lệ.
const displayToIso = (text) => {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  if (!match) return null;
  const [, d, m, y] = match.map(Number);
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
  return `${y}-${pad(m)}-${pad(d)}`;
};

// Tự chèn dấu "/" khi gõ: 24122026 → 24/12/2026
const mask = (raw) => {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
};

/**
 * Ô nhập ngày dạng dd/MM/yyyy (DESIGN.md mục 7), có nút mở lịch của trình duyệt.
 * `value` và `onChange` dùng chuỗi ISO "yyyy-MM-dd" (hoặc null).
 */
const DateInput = forwardRef(function DateInput(
  { label, hint, error, required, value, onChange, min, max, id, className = '', disabled, ...props },
  ref,
) {
  const pickerRef = useRef(null);
  const [lastValue, setLastValue] = useState(value);
  const [text, setText] = useState(() => isoToDisplay(value));
  const [formatError, setFormatError] = useState(null);

  if (value !== lastValue) {
    setLastValue(value);
    setText(isoToDisplay(value));
    setFormatError(null);
  }

  const commit = (nextText) => {
    if (!nextText) {
      setFormatError(null);
      setLastValue(null);
      onChange?.(null);
      return;
    }
    const iso = displayToIso(nextText);
    if (iso) {
      setFormatError(null);
      setLastValue(iso);
      onChange?.(iso);
    } else if (nextText.length === 10) {
      setFormatError('Ngày không hợp lệ. Nhập theo dạng dd/mm/yyyy, ví dụ 24/12/2026.');
    }
  };

  const handleChange = (event) => {
    const next = mask(event.target.value);
    setText(next);
    if (next.length === 10 || next === '') commit(next);
  };

  const openPicker = () => {
    const picker = pickerRef.current;
    if (!picker) return;
    if (typeof picker.showPicker === 'function') picker.showPicker();
    else picker.click();
  };

  return (
    <Field
      label={label}
      hint={hint}
      error={error ?? formatError}
      required={required}
      id={id}
      className={className}
    >
      {({ id: fieldId, describedBy, invalid }) => (
        <div className="relative">
          <input
            ref={ref}
            id={fieldId}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="dd/mm/yyyy"
            required={required}
            disabled={disabled}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            value={text}
            onChange={handleChange}
            onBlur={() => commit(text)}
            className={controlClass(invalid, 'h-11 md:h-9 pr-11 pl-3 tabular-nums md:pr-10')}
            {...props}
          />
          <button
            type="button"
            onClick={openPicker}
            disabled={disabled}
            aria-label="Mở lịch"
            className="absolute top-0 right-0 flex h-11 w-11 cursor-pointer items-center justify-center rounded-md text-text-secondary hover:text-text md:h-9 md:w-9 disabled:cursor-not-allowed"
          >
            <Calendar size={16} strokeWidth={1.75} aria-hidden="true" />
          </button>
          <input
            ref={pickerRef}
            type="date"
            tabIndex={-1}
            aria-hidden="true"
            min={min}
            max={max}
            value={value ?? ''}
            onChange={(e) => {
              const iso = e.target.value || null;
              setText(isoToDisplay(iso));
              setFormatError(null);
              setLastValue(iso);
              onChange?.(iso);
            }}
            className="pointer-events-none absolute right-0 bottom-0 h-0 w-0 opacity-0"
          />
        </div>
      )}
    </Field>
  );
});

export default DateInput;
