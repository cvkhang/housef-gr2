import React from 'react';

export default function Table({ 
  headers = [], 
  children,
  className = '' 
}) {
  return (
    <div className={`bg-surface-container-low border border-outline-variant/10 overflow-x-auto ${className}`}>
      <table className="w-full text-left border-collapse min-w-max">
        <thead>
          <tr className="border-b border-outline-variant/10">
            {headers.map((header, idx) => (
              <th 
                key={idx} 
                className={`px-8 py-6 text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant ${header.align ? `text-${header.align}` : ''}`}
              >
                {header.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant/5">
          {children}
        </tbody>
      </table>
    </div>
  );
}

// Table Row wrapper for standard hover
export function TableRow({ children, className = '' }) {
  return (
    <tr className={`group hover:bg-surface-container-highest transition-colors duration-300 ${className}`}>
      {children}
    </tr>
  );
}

// Table Cell wrapper
export function TableCell({ children, className = '' }) {
  return (
    <td className={`px-8 py-8 ${className}`}>
      {children}
    </td>
  );
}
