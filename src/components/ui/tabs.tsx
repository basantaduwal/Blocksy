'use client';

import { useId, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@/src/lib/utils/cn';

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  ariaLabel: string;
  className?: string;
}

export function Tabs({ items, activeId, onChange, ariaLabel, className }: TabsProps) {
  const baseId = useId();
  const activeItem = items.find((item) => item.id === activeId) ?? items[0];

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = -1;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % items.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + items.length) % items.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = items.length - 1;

    if (nextIndex >= 0) {
      event.preventDefault();
      const target = items[nextIndex];
      onChange(target.id);
      const nextButton = document.getElementById(`${baseId}-tab-${target.id}`);
      nextButton?.focus();
    }
  };

  return (
    <div className={cn('w-full', className)}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-[4px] sf-border bg-sf-surface-muted p-1.5"
      >
        {items.map((item, index) => {
          const isActive = item.id === activeItem?.id;
          return (
            <button
              key={item.id}
              id={`${baseId}-tab-${item.id}`}
              role="tab"
              type="button"
              aria-selected={isActive}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onChange(item.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                'min-h-9 cursor-pointer whitespace-nowrap shrink-0 rounded-[3px] px-4 py-1.5 font-display text-sm font-bold transition-colors duration-150',
                isActive
                  ? 'sf-border bg-sf-accent text-sf-accent-ink sf-shadow-sm'
                  : 'border-2 border-transparent text-sf-ink-muted hover:text-sf-ink'
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {activeItem ? (
        <div
          id={`${baseId}-panel-${activeItem.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${activeItem.id}`}
          className="mt-5"
        >
          {activeItem.content}
        </div>
      ) : null}
    </div>
  );
}
