import React from 'react';

export default function Badge({ children, variant = 'default', className = '' }) {
  const variants = {
    default: "bg-surface-container-high text-on-surface-variant border border-outline-variant/10",
    primary: "bg-surface-container-highest text-on-surface border border-outline-variant/30",
    error: "bg-surface-container-lowest text-on-surface-variant/50 border border-outline-variant/10",
    success: "bg-primary/10 text-primary border border-primary/20",
    outline: "border border-outline-variant text-on-surface-variant"
  };

  return (
    <span className={`inline-flex items-center px-2 py-1 text-[10px] font-bold uppercase tracking-widest ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
}
