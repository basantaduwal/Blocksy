'use client';

import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import { cn } from '@/src/lib/utils/cn';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 font-display font-bold whitespace-nowrap shrink-0 rounded-[4px] sf-border cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-x-0 disabled:translate-y-0 sf-pressable',
  {
    variants: {
      variant: {
        primary: 'bg-sf-accent text-sf-accent-ink hover:bg-sf-accent-hover sf-shadow-sm',
        secondary: 'bg-sf-secondary text-sf-secondary-ink hover:bg-sf-secondary-hover sf-shadow-sm',
        mint: 'bg-sf-mint text-sf-mint-ink hover:bg-sf-mint-hover sf-shadow-sm',
        lavender: 'bg-sf-lavender text-sf-lavender-ink hover:bg-sf-lavender-hover sf-shadow-sm',
        surface: 'bg-sf-surface text-sf-ink hover:bg-sf-surface-muted sf-shadow-sm',
        outline: 'bg-transparent text-sf-ink hover:bg-sf-surface-muted sf-shadow-sm',
        ghost:
          'border-transparent bg-transparent text-sf-ink shadow-none hover:bg-sf-surface-muted hover:border-sf-border hover:shadow-none',
        danger: 'bg-sf-danger text-white hover:brightness-95 sf-shadow-sm',
      },
      size: {
        sm: 'min-h-9 px-3.5 py-1.5 text-sm',
        md: 'min-h-10 px-5 py-2 text-sm',
        lg: 'min-h-12 px-7 py-3 text-base',
        icon: 'h-10 w-10 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
  loadingLabel?: string;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    className,
    variant,
    size,
    type = 'button',
    isLoading = false,
    loadingLabel,
    disabled,
    children,
    ...props
  },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>{loadingLabel ?? children}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
});

export { buttonVariants };
