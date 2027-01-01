import { type HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/src/lib/utils/cn';

const cardVariants = cva('rounded-[4px] bs-border text-bs-ink', {
  variants: {
    variant: {
      default: 'bg-bs-surface bs-shadow-md',
      flat: 'bg-bs-surface shadow-none',
      muted: 'bg-bs-surface-muted bs-shadow-sm',
      elevated: 'bg-bs-surface-elevated bs-shadow-lg',
      secondary: 'bg-bs-secondary text-bs-secondary-ink bs-shadow-md',
      mint: 'bg-bs-mint text-bs-mint-ink bs-shadow-md',
      lavender: 'bg-bs-lavender text-bs-lavender-ink bs-shadow-md',
      accent: 'bg-bs-accent text-bs-accent-ink bs-shadow-md',
    },
    padding: {
      none: 'p-0',
      sm: 'p-4',
      md: 'p-6',
      lg: 'p-8',
    },
  },
  defaultVariants: {
    variant: 'default',
    padding: 'md',
  },
});

export interface CardProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {}

export function Card({ className, variant, padding, ...props }: CardProps) {
  return <div className={cn(cardVariants({ variant, padding }), className)} {...props} />;
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col gap-1.5', className)} {...props} />;
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn('font-display text-xl font-bold leading-snug tracking-tight', className)}
      {...props}
    />
  );
}

export function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-sm leading-relaxed text-bs-ink-muted', className)} {...props} />;
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mt-4', className)} {...props} />;
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t-2 border-bs-border', className)}
      {...props}
    />
  );
}
