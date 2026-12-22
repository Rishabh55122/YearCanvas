import React from 'react';

interface SectionProps {
  title: string;
  id?: string;
  children: React.ReactNode;
  className?: string;
}

export const Section: React.FC<SectionProps> = ({ title, id, children, className = '' }) => {
  return (
    <section
      id={id}
      aria-label={title}
      className={`relative p-6 pt-10 my-8 rough-border bg-card/70 shadow-sm scroll-mt-40 print-avoid-break ${className}`}
    >
      <h2 className="absolute -top-5 left-6 bg-paper px-3 hand-title text-2xl font-bold tracking-tight text-ink z-10">
        {title}
      </h2>
      <div className="mt-2 text-ink">{children}</div>
    </section>
  );
};
