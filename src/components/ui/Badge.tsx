import React from 'react';
import { cn } from '../../lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  className,
  ...props
}) => {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide border',
        {
          'bg-indigo-50 border-indigo-200 text-indigo-700': variant === 'primary',
          'bg-slate-100 border-slate-200 text-slate-600': variant === 'neutral',
          'bg-emerald-50 border-emerald-200 text-emerald-700': variant === 'success',
          'bg-amber-50 border-amber-200 text-amber-700': variant === 'warning',
          'bg-rose-50 border-rose-200 text-rose-700': variant === 'danger',
          'bg-sky-50 border-sky-200 text-sky-700': variant === 'info',
        },
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
