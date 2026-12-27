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

function readStorage(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors in sandboxed/restricted iframe contexts.
  }
}

export function applyThemeToDom(theme: ThemeMode, accent: AccentPreset): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  if (accent === 'yellow') {
    root.removeAttribute('data-accent');
  } else {
    root.setAttribute('data-accent', accent);
  }
}

export const useUIStore = create<UIState>((set) => ({
  theme: 'light',
  accent: 'yellow',
  activeDocsTab: 'overview',
  hydrated: false,
  hydratePreferences: () => {
    const storedTheme = readStorage('blocksy-theme');
    const storedAccent = readStorage('blocksy-accent');

    const theme: ThemeMode = storedTheme === 'dark' ? 'dark' : 'light';
    const accent: AccentPreset =
      storedAccent === 'coral' || storedAccent === 'mint' || storedAccent === 'lavender'
        ? storedAccent
        : 'yellow';

    applyThemeToDom(theme, accent);
    set({ theme, accent, hydrated: true });
  },
  setTheme: (theme) =>
    set((state) => {
      writeStorage('blocksy-theme', theme);
      applyThemeToDom(theme, state.accent);
      return { theme, hydrated: true };
    }),
  toggleTheme: () =>
    set((state) => {
      const next: ThemeMode = state.theme === 'light' ? 'dark' : 'light';
      writeStorage('blocksy-theme', next);
      applyThemeToDom(next, state.accent);
      return { theme: next, hydrated: true };
    }),
  setAccent: (accent) =>
    set((state) => {
      writeStorage('blocksy-accent', accent);
      applyThemeToDom(state.theme, accent);
      return { accent, hydrated: true };
    }),
  setActiveDocsTab: (activeDocsTab) => set({ activeDocsTab }),
}));
