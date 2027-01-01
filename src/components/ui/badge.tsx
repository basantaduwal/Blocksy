import { type HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/src/lib/utils/cn';

/**
 * Geometric Neubrutalist Badge / Stamp component.
 * Intentionally square-cornered (never pill capsules) and reserved for
 * explicit state signaling or compact interactive tags.
 */
const badgeVariants = cva(
  'inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-[2px] border-2 px-2.5 py-0.5 text-xs font-bold leading-tight',
  {
    variants: {
      variant: {
        neutral: 'border-bs-border bg-bs-surface-muted text-bs-ink',
        accent: 'border-bs-border bg-bs-accent text-bs-accent-ink',
        secondary: 'border-bs-border bg-bs-secondary text-bs-secondary-ink',
        mint: 'border-bs-border bg-bs-mint text-bs-mint-ink',
        lavender: 'border-bs-border bg-bs-lavender text-bs-lavender-ink',
        success: 'border-bs-success bg-bs-success-surface text-bs-success-ink',
        warning: 'border-bs-warning bg-bs-warning-surface text-bs-warning-ink',
        danger: 'border-bs-danger bg-bs-danger-surface text-bs-danger-ink',
        info: 'border-bs-info bg-bs-info-surface text-bs-info-ink',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  }
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { badgeVariants };
