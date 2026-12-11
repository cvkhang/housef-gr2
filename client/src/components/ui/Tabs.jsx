import { useId, useRef } from 'react';

/**
 * DESIGN.md mục 6.8. items: [{ value, label, count? }].
 * Phím mũi tên trái/phải, Home, End để chuyển tab.
 */
export default function Tabs({ items, value, onChange, label, className = '' }) {
  const baseId = useId();
  const refs = useRef([]);

  const focusTab = (index) => {
    const i = (index + items.length) % items.length;
    refs.current[i]?.focus();
    onChange(items[i].value);
  };

  const handleKeyDown = (event, index) => {
    if (event.key === 'ArrowRight') focusTab(index + 1);
    else if (event.key === 'ArrowLeft') focusTab(index - 1);
    else if (event.key === 'Home') focusTab(0);
    else if (event.key === 'End') focusTab(items.length - 1);
    else return;
    event.preventDefault();
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      className={`flex gap-4 overflow-x-auto border-b border-border md:gap-6 ${className}`}
    >
      {items.map((item, index) => {
        const selected = item.value === value;
        return (
          <button
            key={item.value}
            ref={(node) => (refs.current[index] = node)}
            id={`${baseId}-${item.value}`}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.value)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={[
              '-mb-px flex h-11 shrink-0 cursor-pointer items-center gap-2 border-b-2 text-sm font-medium whitespace-nowrap transition-colors duration-150 ease-out md:h-10',
              selected
                ? 'border-brand text-text'
                : 'border-transparent text-text-secondary hover:text-text',
            ].join(' ')}
          >
            {item.label}
            {item.count !== undefined && (
              <span className="rounded-sm bg-subtle px-1.5 text-xs text-text-secondary tabular-nums">
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
