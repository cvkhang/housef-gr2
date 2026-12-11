import { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';
import Field from './Field';
import { controlClass } from './field-styles';

/**
 * options: [{ value, label, disabled? }]. Có thể truyền <option> qua children thay cho options.
 */
const Select = forwardRef(function Select(
  { label, hint, error, required, options, placeholder, id, className = '', children, ...props },
  ref,
) {
  return (
    <Field label={label} hint={hint} error={error} required={required} id={id} className={className}>
      {({ id: fieldId, describedBy, invalid }) => (
        <div className="relative">
          <select
            ref={ref}
            id={fieldId}
            required={required}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className={controlClass(invalid, 'h-11 md:h-9 cursor-pointer appearance-none pr-9 pl-3')}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options
              ? options.map((opt) => (
                  <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                    {opt.label}
                  </option>
                ))
              : children}
          </select>
          <ChevronDown
            size={16}
            strokeWidth={1.75}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-text-secondary"
          />
        </div>
      )}
    </Field>
  );
});

export default Select;
