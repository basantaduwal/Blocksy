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
        neutral: 'border-sf-border bg-sf-surface-muted text-sf-ink',
        accent: 'border-sf-border bg-sf-accent text-sf-accent-ink',
        secondary: 'border-sf-border bg-sf-secondary text-sf-secondary-ink',
        mint: 'border-sf-border bg-sf-mint text-sf-mint-ink',
        lavender: 'border-sf-border bg-sf-lavender text-sf-lavender-ink',
        success: 'border-sf-success bg-sf-success-surface text-sf-success-ink',
        warning: 'border-sf-warning bg-sf-warning-surface text-sf-warning-ink',
        danger: 'border-sf-danger bg-sf-danger-surface text-sf-danger-ink',
        info: 'border-sf-info bg-sf-info-surface text-sf-info-ink',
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
