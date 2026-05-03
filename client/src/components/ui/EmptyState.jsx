import React from 'react';

export default function EmptyState({ 
  icon: Icon, 
  title, 
  description, 
  action 
}) {
  return (
    <div className="w-full flex flex-col items-center justify-center p-16 text-center border border-dashed border-outline-variant/20 bg-surface-container-low/50">
      {Icon && (
        <div className="w-20 h-20 mb-6 rounded-full bg-surface-container-highest flex items-center justify-center text-on-surface-variant">
          <Icon size={32} strokeWidth={1.5} />
        </div>
      )}
      <h3 className="text-xl font-bold tracking-tight text-on-surface mb-2">{title}</h3>
      {description && (
        <p className="text-sm font-medium text-on-surface-variant max-w-sm mb-8">
          {description}
        </p>
      )}
      {action && (
        <div>{action}</div>
      )}
    </div>
  );
}
