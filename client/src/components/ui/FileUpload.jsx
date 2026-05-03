import React from 'react';
import { UploadCloud, FileType, X } from 'lucide-react';

export default function FileUpload({ 
  onUpload, 
  title = "Upload Evidence", 
  subtitle = "Drag & drop field photos or PDF reports here" 
}) {
  return (
    <div className="w-full">
      <div className="relative border-2 border-dashed border-outline-variant/30 hover:border-primary/50 bg-surface-container-low/50 hover:bg-surface-container-highest transition-all duration-300 p-12 flex flex-col items-center justify-center cursor-pointer group">
        
        {/* Hidden File Input */}
        <input 
          type="file" 
          multiple
          accept="image/*,.pdf"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              onUpload(Array.from(e.target.files));
            }
          }}
        />

        <div className="w-16 h-16 rounded-full bg-surface-container-highest group-hover:bg-primary/10 flex items-center justify-center mb-6 cubic-transition">
          <UploadCloud className="text-on-surface-variant group-hover:text-primary cubic-transition" size={28} />
        </div>
        
        <h4 className="text-lg font-bold text-on-surface mb-2">{title}</h4>
        <p className="text-xs uppercase tracking-widest text-on-surface-variant font-medium text-center">
          {subtitle}
        </p>

        <div className="mt-8 flex gap-4">
          <span className="flex items-center text-[10px] uppercase font-bold tracking-widest text-on-surface-variant">
            <FileType size={12} className="mr-1" /> JPEG / PNG
          </span>
          <span className="flex items-center text-[10px] uppercase font-bold tracking-widest text-on-surface-variant">
            <FileType size={12} className="mr-1" /> PDF
          </span>
        </div>
      </div>
    </div>
  );
}
