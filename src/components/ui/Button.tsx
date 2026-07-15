import React from 'react';
import { cn } from '../../lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'accent';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary',
          'disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
          {
            // Variants
            'bg-[hsl(var(--primary))] text-white hover:bg-[hsl(var(--primary))/0.9] active:scale-[0.98] shadow-sm shadow-indigo-500/20': variant === 'primary',
            'bg-[hsl(var(--secondary))] text-[hsl(var(--secondary-foreground))] hover:bg-slate-200 dark:hover:bg-slate-800 active:scale-[0.98]': variant === 'secondary',
            'border border-[hsl(var(--border))] bg-transparent text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))] active:scale-[0.98]': variant === 'outline',
            'text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))] active:scale-[0.98]': variant === 'ghost',
            'bg-[hsl(var(--destructive))] text-white hover:bg-[hsl(var(--destructive))/0.9] active:scale-[0.98]': variant === 'destructive',
            'bg-[hsl(var(--accent))] text-white hover:bg-[hsl(var(--accent))/0.9] active:scale-[0.98] shadow-sm shadow-purple-500/20': variant === 'accent',
            
            // Sizes
            'h-9 px-3 text-xs': size === 'sm',
            'h-10 px-4 py-2 text-sm': size === 'md',
            'h-12 px-6 text-base': size === 'lg',
            'h-10 w-10 p-0': size === 'icon',
          },
          className
        )}
        {...props}
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <svg
              className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Loading...
          </span>
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
