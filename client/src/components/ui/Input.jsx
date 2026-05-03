import React, { forwardRef } from 'react';

const Input = forwardRef(({ 
  label, 
  error, 
  className = '',
  icon: Icon,
  ...props 
}, ref) => {
  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="text-[0.625rem] text-on-surface-variant uppercase tracking-widest font-bold block">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" size={18} />
        )}
        <input
          ref={ref}
          className={`w-full bg-surface-container-low border-none focus:ring-1 focus:ring-primary focus:bg-surface-bright text-sm text-on-surface placeholder-on-surface-variant/30 cubic-transition outline-none ${Icon ? 'pl-12' : 'px-6'} py-4 ${error ? 'ring-1 ring-error focus:ring-error' : ''}`}
          {...props}
        />
      </div>
      {error && (
        <p className="text-[10px] text-error uppercase tracking-widest font-bold mt-1">
          {error}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;
