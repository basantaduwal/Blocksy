'use client';

import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark';
export type AccentPreset = 'yellow' | 'coral' | 'mint' | 'lavender';

interface UIState {
  theme: ThemeMode;
  accent: AccentPreset;
  activeDocsTab: 'overview' | 'schema' | 'supabase';
  hydrated: boolean;
  hydratePreferences: () => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setAccent: (accent: AccentPreset) => void;
  setActiveDocsTab: (tab: 'overview' | 'schema' | 'supabase') => void;
}

export const useUIStore = create<UIState>((set) => ({
  theme: 'light',
  accent: 'yellow',
  activeDocsTab: 'overview',
  hydrated: false,
  hydratePreferences: () => {
    if (typeof window === 'undefined') return;
    const storedTheme = window.localStorage.getItem('blocksy-theme');
    const storedAccent = window.localStorage.getItem('blocksy-accent');

    const theme: ThemeMode = storedTheme === 'dark' ? 'dark' : 'light';
    const accent: AccentPreset =
      storedAccent === 'coral' || storedAccent === 'mint' || storedAccent === 'lavender'
        ? storedAccent
        : 'yellow';

    set({ theme, accent, hydrated: true });
  },
  setTheme: (theme) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('blocksy-theme', theme);
    }
    set({ theme });
  },
  toggleTheme: () =>
    set((state) => {
      const next: ThemeMode = state.theme === 'light' ? 'dark' : 'light';
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('blocksy-theme', next);
      }
      return { theme: next };
    }),
  setAccent: (accent) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('blocksy-accent', accent);
    }
    set({ accent });
  },
  setActiveDocsTab: (activeDocsTab) => set({ activeDocsTab }),
}));
