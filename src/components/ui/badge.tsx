import * as React from 'react';
import { cn } from '@/lib/utils';

export function Badge({
  className,
  variant = 'default',
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: 'default' | 'success' | 'muted' | 'danger';
}) {
  const map = {
    default: 'bg-blue-100 text-blue-800',
    success: 'bg-green-100 text-green-800',
    muted: 'bg-slate-100 text-slate-600',
    danger: 'bg-red-100 text-red-700',
  } as const;
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
        map[variant],
        className
      )}
      {...props}
    />
  );
}
