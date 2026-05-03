import React from 'react';

export default function Avatar({ 
  src, 
  alt = 'Avatar', 
  name, 
  size = 'md', 
  className = '',
  color = 'c89f59' 
}) {
  const sizes = {
    sm: "w-6 h-6 text-[8px]",
    md: "w-8 h-8 text-[10px]",
    lg: "w-10 h-10 text-xs",
    xl: "w-16 h-16 text-sm"
  };

  const imageSrc = src || `https://ui-avatars.com/api/?name=${encodeURIComponent(name || alt)}&background=${color}&color=000`;

  return (
    <div className={`${sizes[size]} bg-surface-container-highest overflow-hidden grayscale hover:grayscale-0 cubic-transition shrink-0 ${className}`}>
      <img 
        src={imageSrc} 
        alt={alt} 
        className="w-full h-full object-cover shrink-0" 
      />
    </div>
  );
}
