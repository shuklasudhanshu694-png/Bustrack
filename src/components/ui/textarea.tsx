import * as React from 'react';
import { cn } from '@/lib/utils';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'w-full px-4 py-3 rounded-xl border-[1.5px] border-slate-200 bg-white text-sm outline-none focus:border-blue-600 transition-colors resize-y min-h-[80px]',
      className
    )}
    {...props}
  />
));
Textarea.displayName = 'Textarea';
