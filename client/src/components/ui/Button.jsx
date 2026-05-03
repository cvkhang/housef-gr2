import React from 'react';

export default function Button({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  ...props 
}) {
  const baseStyles = "inline-flex items-center justify-center font-bold uppercase tracking-widest transition-all duration-300 cubic-transition active:scale-[0.98] outline-none disabled:opacity-50 disabled:pointer-events-none cursor-pointer";
  
  const variants = {
    primary: "bg-primary text-on-primary hover:bg-primary-dim",
    secondary: "bg-surface-container-highest text-on-surface hover:bg-surface-bright border border-outline-variant/10",
    ghost: "bg-transparent text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high",
    danger: "bg-error container text-error hover:bg-error hover:text-on-error border border-error/20"
  };

  const sizes = {
    sm: "px-4 py-2 text-[10px]",
    md: "px-8 py-4 text-xs",
    lg: "px-12 py-5 text-[0.6875rem]" 
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
