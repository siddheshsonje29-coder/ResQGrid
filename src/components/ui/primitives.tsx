import React from 'react';
import { cn } from '@/lib/utils';

export function Badge({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-[#2B4266] bg-[#162338] px-2.5 py-0.5 text-[11px] font-medium tracking-wide text-slate-200',
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-xl border border-[#1F314D] bg-[#111C2E] shadow-panel',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
