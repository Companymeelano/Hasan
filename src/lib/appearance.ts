import type { Appearance } from '../types';

export const APPEARANCE_KEY = 'al-naser-appearance-v1';
export const DEFAULT_APPEARANCE: Appearance = { theme: 'light', textSize: 'standard' };

export function normalizeAppearance(value: unknown): Appearance {
  const candidate = value && typeof value === 'object' ? value as Partial<Appearance> : {};
  return {
    theme: candidate.theme === 'dark' ? 'dark' : 'light',
    textSize: candidate.textSize === 'large' || candidate.textSize === 'extra-large' ? candidate.textSize : 'standard',
  };
}

export function cachedAppearance(): Appearance {
  try { return normalizeAppearance(JSON.parse(localStorage.getItem(APPEARANCE_KEY) || 'null')); } catch { return { ...DEFAULT_APPEARANCE }; }
}

export function applyAppearance(value: unknown): Appearance {
  const appearance = normalizeAppearance(value);
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = appearance.theme;
    document.documentElement.dataset.textSize = appearance.textSize;
    document.documentElement.style.colorScheme = appearance.theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', appearance.theme === 'dark' ? '#172439' : '#f3f6fa');
  }
  try { localStorage.setItem(APPEARANCE_KEY, JSON.stringify(appearance)); } catch { /* The saved data remains the source of truth when browser storage is unavailable. */ }
  return appearance;
}
