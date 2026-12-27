import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark';
export type AccentPreset = 'yellow' | 'coral' | 'mint' | 'lavender';

interface UIState {
  theme: ThemeMode;
  accent: AccentPreset;
  activeDocsTab: 'overview' | 'schema' | 'supabase';
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setAccent: (accent: AccentPreset) => void;
  setActiveDocsTab: (tab: 'overview' | 'schema' | 'supabase') => void;
}

function readInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  const stored = window.localStorage.getItem('siteforge-theme');
  if (stored === 'dark' || stored === 'light') return stored;
  return 'light';
}

function readInitialAccent(): AccentPreset {
  if (typeof window === 'undefined') return 'yellow';
  const stored = window.localStorage.getItem('siteforge-accent');
  if (stored === 'yellow' || stored === 'coral' || stored === 'mint' || stored === 'lavender') {
    return stored;
  }
  return 'yellow';
}

export const useUIStore = create<UIState>((set) => ({
  theme: readInitialTheme(),
  accent: readInitialAccent(),
  activeDocsTab: 'overview',
  setTheme: (theme) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('siteforge-theme', theme);
    }
    set({ theme });
  },
  toggleTheme: () =>
    set((state) => {
      const next: ThemeMode = state.theme === 'light' ? 'dark' : 'light';
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('siteforge-theme', next);
      }
      return { theme: next };
    }),
  setAccent: (accent) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('siteforge-accent', accent);
    }
    set({ accent });
  },
  setActiveDocsTab: (activeDocsTab) => set({ activeDocsTab }),
}));
