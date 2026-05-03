import React from 'react';

export default function ScoreDisplay({ score, label = "Performance Score" }) {
  // Clamp score between 0 and 100
  const normalizedScore = Math.min(100, Math.max(0, parseInt(score) || 0));
  
  // Decide color based on score
  let colorClass = "text-primary";
  let bgClass = "bg-primary";
  if (normalizedScore < 50) {
    colorClass = "text-error";
    bgClass = "bg-error";
  } else if (normalizedScore >= 95) {
    colorClass = "text-success";
    bgClass = "bg-success";
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <label className="text-[0.625rem] text-on-surface-variant uppercase tracking-widest font-bold">
          {label}
        </label>
        <span className={`text-4xl font-light ${colorClass}`}>
          {normalizedScore}
          <span className="text-sm text-on-surface-variant ml-1">/100</span>
        </span>
      </div>
      <div className="relative pt-2">
        <div className="w-full bg-surface-container-highest h-1 rounded-sm overflow-hidden">
          <div 
            className={`h-full ${bgClass} transition-all duration-1000 ease-out`} 
            style={{ width: `${normalizedScore}%` }}
          ></div>
        </div>
        <div className="flex justify-between mt-4 text-[0.625rem] text-on-surface-variant/40 font-mono">
          <span>0</span>
          <span>25</span>
          <span>50</span>
          <span>75</span>
          <span>100</span>
        </div>
      </div>
    </div>
  );
}
