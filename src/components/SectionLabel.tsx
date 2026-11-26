import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

/** Small "(02) —— LABEL" kicker used above section headings. */
export function SectionLabel({
  index,
  children,
  className,
}: {
  index: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        'flex items-center gap-3 text-xs font-semibold tracking-[0.22em] text-white/70 uppercase md:text-xs',
        className,
      )}
    >
      <span className="font-display text-sm tracking-normal text-brand-bright">({index})</span>
      <span aria-hidden="true" className="h-px w-8 bg-brand md:w-12" />
      {children}
    </p>
  );
}
