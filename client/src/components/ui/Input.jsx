import { forwardRef } from 'react';
import Field from './Field';
import { controlClass } from './field-styles';

const Input = forwardRef(function Input(
  { label, hint, error, required, icon: Icon, suffix, id, className = '', inputClassName = '', ...props },
  ref,
) {
  return (
    <Field label={label} hint={hint} error={error} required={required} id={id} className={className}>
      {({ id: fieldId, describedBy, invalid }) => (
        <div className="relative">
          {Icon && (
            <Icon
              size={16}
              strokeWidth={1.75}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-text-tertiary"
            />
          )}
          <input
            ref={ref}
            id={fieldId}
            required={required}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className={controlClass(
              invalid,
              `h-11 md:h-9 ${Icon ? 'pl-9' : 'pl-3'} ${suffix ? 'pr-8' : 'pr-3'} ${inputClassName}`,
            )}
            {...props}
          />
          {suffix && (
            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-text-secondary">
              {suffix}
            </span>
          )}
        </div>
      )}
    </Field>
  );
});

export default Input;
