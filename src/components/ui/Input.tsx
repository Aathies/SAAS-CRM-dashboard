import React from 'react';
import { cn } from '../../lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  rightElement?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', label, error, icon, rightElement, ...props }, ref) => {
    return (
      <div className="w-full flex flex-col gap-1.5 text-left">
        {label && (
          <label className="text-xs font-semibold text-slate-600 tracking-wide uppercase">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {icon && (
            <div className="absolute left-3.5 text-slate-400 pointer-events-none">
              {icon}
            </div>
          )}
          <input
            type={type}
            className={cn(
              'w-full h-11 px-4 text-sm bg-white text-slate-900 border border-slate-200 rounded-xl transition-all duration-150 outline-none',
              'focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10',
              'placeholder:text-slate-400 disabled:opacity-50 disabled:bg-slate-50',
              {
                'pl-10': !!icon,
                'pr-10': !!rightElement,
                'border-red-400 focus:border-red-500 focus:ring-red-500/10': !!error,
              },
              className
            )}
            ref={ref}
            {...props}
          />
          {rightElement && (
            <div className="absolute right-3">
              {rightElement}
            </div>
          )}
        </div>
        {error && (
          <p className="text-xs text-red-500 font-medium mt-0.5" id={`${props.name}-error`}>
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
