'use client';

import { useEffect } from 'react';
import { applyThemeToDom, useUIStore } from '@/src/stores/ui-store';

/**
 * Hydrates persisted preferences on the client and synchronizes theme polarity
 * and accent preset onto <html> without causing SSR hydration mismatches.
 */
export function useThemeSync() {
  const theme = useUIStore((state) => state.theme);
  const accent = useUIStore((state) => state.accent);
  const hydrated = useUIStore((state) => state.hydrated);
  const hydratePreferences = useUIStore((state) => state.hydratePreferences);

  useEffect(() => {
    if (!hydrated) {
      hydratePreferences();
    }
  }, [hydrated, hydratePreferences]);

  useEffect(() => {
    applyThemeToDom(theme, accent);
  }, [theme, accent]);

  return { theme, accent };
}
