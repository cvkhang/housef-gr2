import React from 'react';

export default function Card({ children, className = '', hover = false, ...props }) {
  return (
    <div 
      className={`bg-surface-container-low p-6 border border-outline-variant/10 ${hover ? 'hover:bg-surface-container-high bezier-transition group cursor-pointer' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
