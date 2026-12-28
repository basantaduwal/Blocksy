'use client';

import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/src/lib/utils/cn';

const fieldBaseClasses =
  'w-full rounded-[4px] sf-border bg-sf-surface px-3.5 py-2.5 text-sm text-sf-ink placeholder:text-sf-ink-subtle transition-shadow duration-150 focus:outline-none focus:shadow-[3px_3px_0_0_var(--sf-border)] disabled:cursor-not-allowed disabled:opacity-60';

interface FieldWrapperProps {
  id: string;
  label?: string;
  helperText?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

function FieldWrapper({
  id,
  label,
  helperText,
  error,
  required,
  children,
  className,
}: FieldWrapperProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label ? (
        <label htmlFor={id} className="text-sm font-semibold text-sf-ink">
          {label}
          {required ? (
            <span className="ml-1 text-sf-danger" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
      ) : null}
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-sf-danger">
          {error}
        </p>
      ) : helperText ? (
        <p id={`${id}-help`} className="text-xs text-sf-ink-muted">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  containerClassName?: string;
  endAdornment?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    id,
    label,
    helperText,
    error,
    required,
    className,
    containerClassName,
    endAdornment,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const describedBy = error ? `${fieldId}-error` : helperText ? `${fieldId}-help` : undefined;

  const inputElement = (
    <input
      ref={ref}
      id={fieldId}
      required={required}
      aria-invalid={Boolean(error) || undefined}
      aria-describedby={describedBy}
      className={cn(
        fieldBaseClasses,
        'min-h-11',
        Boolean(endAdornment) && 'pr-12',
        error && 'border-sf-danger focus:shadow-[3px_3px_0_0_var(--sf-danger)]',
        className
      )}
      {...props}
    />
  );

  return (
    <FieldWrapper
      id={fieldId}
      label={label}
      helperText={helperText}
      error={error}
      required={required}
      className={containerClassName}
    >
      {endAdornment ? (
        <div className="relative flex items-center">
          {inputElement}
          <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center">
            {endAdornment}
          </div>
        </div>
      ) : (
        inputElement
      )}
    </FieldWrapper>
  );
});

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: string;
  containerClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { id, label, helperText, error, required, className, containerClassName, rows = 4, ...props },
  ref
) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const describedBy = error ? `${fieldId}-error` : helperText ? `${fieldId}-help` : undefined;

  return (
    <FieldWrapper
      id={fieldId}
      label={label}
      helperText={helperText}
      error={error}
      required={required}
      className={containerClassName}
    >
      <textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        required={required}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        className={cn(
          fieldBaseClasses,
          'resize-y leading-relaxed',
          error && 'border-sf-danger focus:shadow-[3px_3px_0_0_var(--sf-danger)]',
          className
        )}
        {...props}
      />
    </FieldWrapper>
  );
});

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  helperText?: string;
  error?: string;
  options: SelectOption[];
  containerClassName?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { id, label, helperText, error, required, options, className, containerClassName, ...props },
  ref
) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const describedBy = error ? `${fieldId}-error` : helperText ? `${fieldId}-help` : undefined;

  return (
    <FieldWrapper
      id={fieldId}
      label={label}
      helperText={helperText}
      error={error}
      required={required}
      className={containerClassName}
    >
      <div className="relative">
        <select
          ref={ref}
          id={fieldId}
          required={required}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={cn(
            fieldBaseClasses,
            'min-h-11 appearance-none pr-10 font-medium',
            error && 'border-sf-danger',
            className
          )}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sf-ink"
          aria-hidden="true"
        />
      </div>
    </FieldWrapper>
  );
});
