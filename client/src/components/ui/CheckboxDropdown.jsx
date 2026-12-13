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
        type="button"
        aria-expanded={isOpen}
        className="flex h-11 min-w-40 items-center justify-between rounded-md border border-border-input bg-surface px-3 text-base text-text transition-colors duration-150 ease-out hover:bg-subtle md:h-9 md:text-sm"
      >
        <div className="flex items-center whitespace-nowrap overflow-hidden text-ellipsis mr-2">
          {Icon && <Icon size={16} strokeWidth={1.75} aria-hidden="true" className="mr-2 shrink-0 text-text-secondary" />}
          <span>{selectedCount === 0 ? title : `${title} (${selectedCount})`}</span>
        </div>
        <ChevronDown size={16} strokeWidth={1.75} aria-hidden="true" className="text-text-secondary" />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 z-40 mt-1 max-h-64 w-max min-w-full overflow-y-auto rounded-md border border-border bg-surface p-1 shadow-overlay">
          {options.length === 0 ? (
            <div className="px-3 py-2 text-sm text-text-secondary">Không có lựa chọn</div>
          ) : (
            options.map((opt) => {
              const isSelected = selectedValues.includes(opt.value);
              return (
                <button
                  type="button"
                  role="menuitemcheckbox"
                  aria-checked={isSelected}
                  key={opt.value}
                  className="group flex h-11 w-full cursor-pointer items-center rounded-sm px-3 text-left hover:bg-subtle md:h-9"
                  onClick={() => handleToggle(opt.value)}
                >
                  <div className={`w-4 h-4 rounded-sm border mr-3 flex items-center justify-center shrink-0 transition-colors ${isSelected ? 'bg-brand border-brand text-on-brand' : 'border-border-input text-transparent group-hover:border-brand'}`}>
                    <Check size={12} strokeWidth={3} className={isSelected ? 'opacity-100' : 'opacity-0'} />
                  </div>
                  <span className="text-sm text-text select-none">{opt.label}</span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
