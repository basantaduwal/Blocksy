import { type HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/src/lib/utils/cn';

const cardVariants = cva('rounded-[4px] sf-border text-sf-ink', {
  variants: {
    variant: {
      default: 'bg-sf-surface sf-shadow-md',
      flat: 'bg-sf-surface shadow-none',
      muted: 'bg-sf-surface-muted sf-shadow-sm',
      elevated: 'bg-sf-surface-elevated sf-shadow-lg',
      secondary: 'bg-sf-secondary text-sf-secondary-ink sf-shadow-md',
      mint: 'bg-sf-mint text-sf-mint-ink sf-shadow-md',
      lavender: 'bg-sf-lavender text-sf-lavender-ink sf-shadow-md',
      accent: 'bg-sf-accent text-sf-accent-ink sf-shadow-md',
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
  return <p className={cn('text-sm leading-relaxed text-sf-ink-muted', className)} {...props} />;
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mt-4', className)} {...props} />;
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t-2 border-sf-border', className)}
      {...props}
    />
  );
}
