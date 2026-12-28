'use client';

import { Moon, Sun } from 'lucide-react';
import { useThemeSync } from '@/src/hooks/use-theme';
import { useUIStore } from '@/src/stores/ui-store';
import { cn } from '@/src/lib/utils/cn';
import { Button } from './button';

export interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme } = useThemeSync();
  const hydrated = useUIStore((state) => state.hydrated);
  const toggleTheme = useUIStore((state) => state.toggleTheme);

  const isDark = hydrated && theme === 'dark';
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <Button
      type="button"
      variant="surface"
      size="icon"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      aria-pressed={isDark}
      className={cn('h-9 w-9 shrink-0', className)}
    >
      {isDark ? (
        <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
      ) : (
        <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
      )}
    </Button>
  );
}
