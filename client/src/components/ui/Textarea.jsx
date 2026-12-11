import { forwardRef } from 'react';
import Field from './Field';
import { controlClass } from './field-styles';

const Textarea = forwardRef(function Textarea(
  { label, hint, error, required, id, rows = 4, className = '', ...props },
  ref,
) {
  return (
    <Field label={label} hint={hint} error={error} required={required} id={id} className={className}>
      {({ id: fieldId, describedBy, invalid }) => (
        <textarea
          ref={ref}
          id={fieldId}
          rows={rows}
          required={required}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={controlClass(invalid, 'min-h-20 resize-y px-3 py-2')}
          {...props}
        />
      )}
    </Field>
  );
});

export default Textarea;
