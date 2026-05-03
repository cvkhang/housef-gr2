import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export default function CheckboxDropdown({ title, options, selectedValues, onChange, icon: Icon }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggle = (value) => {
    if (selectedValues.includes(value)) {
      onChange(selectedValues.filter(v => v !== value));
    } else {
      onChange([...selectedValues, value]);
    }
  };

  const selectedCount = selectedValues.length;

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between bg-surface-container border border-outline-variant/20 px-3 py-2 focus-within:border-primary cubic-transition min-w-[160px] text-sm text-on-surface hover:bg-surface-container-high outline-none"
      >
        <div className="flex items-center whitespace-nowrap overflow-hidden text-ellipsis mr-2">
          {Icon && <Icon size={16} className="text-on-surface-variant mr-3 shrink-0" />}
          <span>{selectedCount === 0 ? title : `${title} (${selectedCount})`}</span>
        </div>
        <ChevronDown size={14} className={`text-on-surface-variant transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute z-50 top-full mt-1 left-0 min-w-full w-max max-h-64 overflow-y-auto custom-scrollbar bg-surface-container-highest border border-outline-variant/20 shadow-xl rounded-sm p-1">
          {options.length === 0 ? (
            <div className="px-3 py-2 text-xs text-on-surface-variant italic">Không có lựa chọn</div>
          ) : (
            options.map((opt) => {
              const isSelected = selectedValues.includes(opt.value);
              return (
                <div 
                  key={opt.value} 
                  className="flex items-center px-3 py-2 cursor-pointer hover:bg-surface-bright transition-colors rounded-sm group"
                  onClick={() => handleToggle(opt.value)}
                >
                  <div className={`w-4 h-4 rounded-sm border mr-3 flex items-center justify-center shrink-0 transition-colors ${isSelected ? 'bg-primary border-primary text-on-primary' : 'border-outline-variant group-hover:border-primary/50 text-transparent'}`}>
                    <Check size={12} strokeWidth={3} className={isSelected ? 'opacity-100' : 'opacity-0'} />
                  </div>
                  <span className="text-sm text-on-surface select-none">{opt.label}</span>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
