import * as React from 'react';
import { cn } from '@/lib/utils';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'w-full h-12 px-4 rounded-xl border-[1.5px] border-slate-200 bg-white text-[15px] outline-none focus:border-blue-600 transition-colors',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';
