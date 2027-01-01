'use client';

import { create } from 'zustand';
import type { PreviewViewport } from '@/src/components/website-renderer/website-renderer';
import type { ProjectSortOption, ProjectViewMode } from '@/src/lib/utils/projects';
import type { WebsiteThemeStyle } from '@/src/types/website';

export type ThemeMode = 'light' | 'dark';
export type AccentPreset = 'yellow' | 'coral' | 'mint' | 'lavender';
export type DefaultStylePreset = WebsiteThemeStyle | '';

export interface WorkspacePreferences {
  defaultProjectView: ProjectViewMode;
  defaultProjectSort: ProjectSortOption;
  defaultPreviewViewport: PreviewViewport;
  defaultPreferredStyle: DefaultStylePreset;
  studioBrandName: string;
}

export const DEFAULT_WORKSPACE_PREFERENCES: WorkspacePreferences = {
  defaultProjectView: 'grid',
  defaultProjectSort: 'updated_desc',
  defaultPreviewViewport: 'desktop',
  defaultPreferredStyle: '',
  studioBrandName: '',
};

const VALID_STYLES: ReadonlySet<string> = new Set<WebsiteThemeStyle>([
  'minimal',
  'editorial',
  'bold',
  'corporate',
  'playful',
  'luxury',
]);

interface UIState extends WorkspacePreferences {
  theme: ThemeMode;
  accent: AccentPreset;
  activeDocsTab: 'overview' | 'schema' | 'supabase';
  hydrated: boolean;
  hydratePreferences: () => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setAccent: (accent: AccentPreset) => void;
  setDefaultProjectView: (view: ProjectViewMode) => void;
  setDefaultProjectSort: (sort: ProjectSortOption) => void;
  setDefaultPreviewViewport: (viewport: PreviewViewport) => void;
  setDefaultPreferredStyle: (style: DefaultStylePreset) => void;
  setStudioBrandName: (name: string) => void;
  resetPreferences: () => void;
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

function removeStorage(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors in sandboxed/restricted iframe contexts.
  }
}

const PREF_STORAGE_KEYS = [
  'blocksy-theme',
  'blocksy-accent',
  'blocksy-default-view',
  'blocksy-default-sort',
  'blocksy-default-viewport',
  'blocksy-default-style',
  'blocksy-studio-brand',
] as const;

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
  ...DEFAULT_WORKSPACE_PREFERENCES,
  activeDocsTab: 'overview',
  hydrated: false,
  hydratePreferences: () => {
    const storedTheme = readStorage('blocksy-theme');
    const storedAccent = readStorage('blocksy-accent');
    const storedView = readStorage('blocksy-default-view');
    const storedSort = readStorage('blocksy-default-sort');
    const storedViewport = readStorage('blocksy-default-viewport');
    const storedStyle = readStorage('blocksy-default-style');
    const storedBrand = readStorage('blocksy-studio-brand');

    const theme: ThemeMode = storedTheme === 'dark' ? 'dark' : 'light';
    const accent: AccentPreset =
      storedAccent === 'coral' || storedAccent === 'mint' || storedAccent === 'lavender'
        ? storedAccent
        : 'yellow';
    const defaultProjectView: ProjectViewMode = storedView === 'list' ? 'list' : 'grid';
    const defaultProjectSort: ProjectSortOption =
      storedSort === 'created_desc' || storedSort === 'name_asc' ? storedSort : 'updated_desc';
    const defaultPreviewViewport: PreviewViewport =
      storedViewport === 'tablet' || storedViewport === 'mobile' ? storedViewport : 'desktop';
    const defaultPreferredStyle: DefaultStylePreset =
      storedStyle && VALID_STYLES.has(storedStyle) ? (storedStyle as WebsiteThemeStyle) : '';
    const studioBrandName = typeof storedBrand === 'string' ? storedBrand.slice(0, 80) : '';

    applyThemeToDom(theme, accent);
    set({
      theme,
      accent,
      defaultProjectView,
      defaultProjectSort,
      defaultPreviewViewport,
      defaultPreferredStyle,
      studioBrandName,
      hydrated: true,
    });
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
  setDefaultProjectView: (defaultProjectView) => {
    writeStorage('blocksy-default-view', defaultProjectView);
    set({ defaultProjectView, hydrated: true });
  },
  setDefaultProjectSort: (defaultProjectSort) => {
    writeStorage('blocksy-default-sort', defaultProjectSort);
    set({ defaultProjectSort, hydrated: true });
  },
  setDefaultPreviewViewport: (defaultPreviewViewport) => {
    writeStorage('blocksy-default-viewport', defaultPreviewViewport);
    set({ defaultPreviewViewport, hydrated: true });
  },
  setDefaultPreferredStyle: (defaultPreferredStyle) => {
    if (defaultPreferredStyle) {
      writeStorage('blocksy-default-style', defaultPreferredStyle);
    } else {
      removeStorage('blocksy-default-style');
    }
    set({ defaultPreferredStyle, hydrated: true });
  },
  setStudioBrandName: (name) => {
    const trimmed = name.slice(0, 80);
    if (trimmed) {
      writeStorage('blocksy-studio-brand', trimmed);
    } else {
      removeStorage('blocksy-studio-brand');
    }
    set({ studioBrandName: trimmed, hydrated: true });
  },
  resetPreferences: () => {
    for (const key of PREF_STORAGE_KEYS) {
      removeStorage(key);
    }
    applyThemeToDom('light', 'yellow');
    set({
      theme: 'light',
      accent: 'yellow',
      ...DEFAULT_WORKSPACE_PREFERENCES,
      hydrated: true,
    });
  },
  setActiveDocsTab: (activeDocsTab) => set({ activeDocsTab }),
}));
