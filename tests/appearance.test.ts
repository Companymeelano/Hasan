import { afterEach, describe, expect, it, vi } from 'vitest';
import { APPEARANCE_KEY, DEFAULT_APPEARANCE, applyAppearance, cachedAppearance, normalizeAppearance } from '../src/lib/appearance';
import { migrateData, validateData } from '../src/lib/storage';
import { emptyData, seedData } from '../src/lib/seed';

function storage() {
  const values = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => values.set(key, value) });
  return values;
}

afterEach(() => vi.unstubAllGlobals());

describe('appearance preferences', () => {
  it('defaults to a readable light screen and rejects invalid values', () => {
    expect(normalizeAppearance(undefined)).toEqual(DEFAULT_APPEARANCE);
    expect(normalizeAppearance({ theme: 'invalid', textSize: 'tiny' })).toEqual(DEFAULT_APPEARANCE);
    expect(normalizeAppearance({ theme: 'dark', textSize: 'extra-large' })).toEqual({ theme: 'dark', textSize: 'extra-large' });
    expect(normalizeAppearance({ theme: 'dark', textSize: 'invalid' })).toEqual({ theme: 'dark', textSize: 'standard' });
  });

  it('keeps appearance in data migration and backups without changing business data', () => {
    const data = seedData();
    data.settings.appearance = undefined;
    expect(validateData(data)).toBe(true);
    const migrated = migrateData(data);
    expect(migrated.settings.appearance).toEqual(DEFAULT_APPEARANCE);
    expect(migrated.documents).toEqual(data.documents);
    expect(migrated.customers).toEqual(data.customers);
    expect(migrated.settings.name).toBe(data.settings.name);
    const custom = { ...data, settings: { ...data.settings, appearance: { theme: 'dark' as const, textSize: 'large' as const } } };
    expect(migrateData(custom).settings.appearance).toEqual(custom.settings.appearance);
    expect(emptyData().settings.appearance).toEqual(DEFAULT_APPEARANCE);
  });

  it('applies and caches preferences for the lock screen and next launch', () => {
    const values = storage();
    const dataset: Record<string, string> = {};
    const style: Record<string, string> = {};
    const meta = { setAttribute: vi.fn() };
    vi.stubGlobal('document', { documentElement: { dataset, style }, querySelector: () => meta });
    expect(cachedAppearance()).toEqual(DEFAULT_APPEARANCE);
    expect(applyAppearance({ theme: 'dark', textSize: 'large' })).toEqual({ theme: 'dark', textSize: 'large' });
    expect(dataset).toEqual({ theme: 'dark', textSize: 'large' });
    expect(style.colorScheme).toBe('dark');
    expect(meta.setAttribute).toHaveBeenCalledWith('content', '#172439');
    expect(JSON.parse(values.get(APPEARANCE_KEY)!)).toEqual({ theme: 'dark', textSize: 'large' });
    expect(cachedAppearance()).toEqual({ theme: 'dark', textSize: 'large' });
    values.set(APPEARANCE_KEY, 'invalid JSON');
    expect(cachedAppearance()).toEqual(DEFAULT_APPEARANCE);
  });
});
