import { type ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/src/lib/utils/cn';

const alertVariants = cva(
  'flex items-start gap-3 rounded-[4px] border-2 px-4 py-3.5 text-sm leading-relaxed',
  {
    variants: {
      variant: {
        info: 'border-bs-info bg-bs-info-surface text-bs-info-ink',
        success: 'border-bs-success bg-bs-success-surface text-bs-success-ink',
        warning: 'border-bs-warning bg-bs-warning-surface text-bs-warning-ink',
        danger: 'border-bs-danger bg-bs-danger-surface text-bs-danger-ink',
      },
    },
    defaultVariants: {
      variant: 'info',
    },
  }
);

const iconMap = {
  info: Info,
  success: CheckCircle2,
  warning: TriangleAlert,
  danger: AlertCircle,
};

export interface AlertProps extends VariantProps<typeof alertVariants> {
  title: string;
  children?: ReactNode;
  className?: string;
}

export function Alert({ variant = 'info', title, children, className }: AlertProps) {
  const Icon = iconMap[variant ?? 'info'];
  const role = variant === 'danger' || variant === 'warning' ? 'alert' : 'status';

  return (
    <div role={role} className={cn(alertVariants({ variant }), className)}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0">
        <p className="font-display font-bold">{title}</p>
        {children ? <div className="mt-1 opacity-95">{children}</div> : null}
      </div>
    </div>
  );
}
