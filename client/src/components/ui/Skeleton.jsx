import React from 'react';

export default function Skeleton({ className = '' }) {
  return (
    <div className={`animate-pulse bg-surface-container-highest ${className}`}></div>
  );
}

export function SkeletonText({ lines = 3, className = '' }) {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div 
          key={i} 
          className="h-4 bg-surface-container-highest rounded-sm animate-pulse" 
          style={{ width: `${Math.max(50, 100 - i * 15)}%` }}
        ></div>
      ))}
    </div>
  );
}
