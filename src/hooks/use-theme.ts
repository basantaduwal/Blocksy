import { useEffect } from 'react';
import { useUIStore } from '@/src/stores/ui-store';

/**
 * Synchronizes Zustand theme polarity and accent preset onto <html>.
 */
export function useThemeSync() {
  const theme = useUIStore((state) => state.theme);
  const accent = useUIStore((state) => state.accent);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    if (accent === 'yellow') {
      root.removeAttribute('data-accent');
    } else {
      root.setAttribute('data-accent', accent);
    }
  }, [theme, accent]);

  return { theme, accent };
}
