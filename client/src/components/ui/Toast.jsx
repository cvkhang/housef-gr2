import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle, AlertTriangle, Info, X } from 'lucide-react';

export default function Toast({ 
  message, 
  type = 'info', 
  isVisible, 
  onClose,
  duration = 3000
}) {
  useEffect(() => {
    if (isVisible && duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onClose]);

  if (!isVisible) return null;

  const config = {
    success: { icon: CheckCircle, cls: "border-success/20 bg-success/10 text-success" },
    error: { icon: AlertTriangle, cls: "border-error/20 bg-error/10 text-error" },
    info: { icon: Info, cls: "border-outline-variant/30 bg-surface-container-highest text-on-surface" },
    warning: { icon: AlertTriangle, cls: "border-primary/30 bg-primary/10 text-primary" },
  };

  const { icon: Icon, cls } = config[type] || config.info;

  return createPortal(
    <div className="fixed bottom-8 right-8 z-[100] animate-in slide-in-from-bottom-5 fade-in duration-300">
      <div className={`flex items-center p-4 border shadow-xl ${cls} min-w-[300px]`}>
        <Icon size={20} className="mr-4 shrink-0" />
        <p className="text-sm font-bold tracking-wide flex-1 mr-6">{message}</p>
        <button 
          onClick={onClose}
          className="text-current opacity-70 hover:opacity-100 transition-opacity p-1"
        >
          <X size={16} />
        </button>
      </div>
    </div>,
    document.getElementById('root') || document.body
  );
}
