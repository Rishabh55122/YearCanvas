
import React from 'react';

interface SectionProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  onRemove?: () => void;
  draggable?: boolean;
}

export const Section: React.FC<SectionProps> = ({ title, children, className = "", onRemove, draggable }) => {
  return (
    <div className={`relative p-6 pt-10 my-8 rough-border bg-white/60 shadow-sm transition-all hover:scale-[1.005] ${className}`}>
      <div className="absolute -top-5 left-6 bg-[var(--bg-paper)] px-3 hand-title text-2xl font-bold tracking-tight text-[var(--text-main)] z-10">
        {title}
      </div>
      {draggable && (
        <div className="absolute -top-3 right-6 bg-transparent px-1 opacity-20 cursor-move no-print">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/>
          </svg>
        </div>
      )}
      <div className="mt-2 text-[var(--text-main)]">
        {children}
      </div>
    </div>
  );
};
