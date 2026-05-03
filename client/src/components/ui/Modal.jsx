import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { createPortal } from 'react-dom';

export default function Modal({ 
  isOpen, 
  onClose, 
  children, 
  className = '', 
  hideClose = false 
}) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 bg-surface/85 dark:bg-surface/85 backdrop-blur-md">
      <div 
        className="absolute inset-0 z-0 cursor-pointer" 
        onClick={onClose}
      ></div>
      <div className={`bg-surface w-full max-w-2xl max-h-[90vh] flex flex-col relative overflow-hidden shadow-2xl z-10 border border-outline-variant/10 ${className}`}>
        {!hideClose && (
          <button 
            onClick={onClose}
            className="absolute top-6 right-8 z-50 text-on-surface-variant hover:text-on-surface transition-colors duration-300 pointer-events-auto"
          >
            <X size={24} />
          </button>
        )}
        <div className="overflow-y-auto no-scrollbar flex-1 w-full relative">
          {children}
        </div>
      </div>
    </div>,
    document.getElementById('root')
  );
}
