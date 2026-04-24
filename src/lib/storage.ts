import { Preferences } from '@capacitor/preferences';

const KEY = 'business_tycoon_save_v1';

let isNativeCached: boolean | null = null;
function isNative(): boolean {
  if (isNativeCached !== null) return isNativeCached;
  try {
    // @ts-expect-error capacitor global
    const cap = window.Capacitor;
    isNativeCached = !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
  } catch {
    isNativeCached = false;
  }
  return isNativeCached!;
}

export async function loadSave(): Promise<string | null> {
  try {
    if (isNative()) {
      const { value } = await Preferences.get({ key: KEY });
      return value ?? null;
    }
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export async function writeSave(data: string): Promise<void> {
  try {
    if (isNative()) {
      await Preferences.set({ key: KEY, value: data });
      return;
    }
    localStorage.setItem(KEY, data);
  } catch {
    /* ignore */
  }
}

export async function clearSave(): Promise<void> {
  try {
    if (isNative()) {
      await Preferences.remove({ key: KEY });
      return;
    }
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
