import type { StorageLike } from "./cache";

export const STORAGE_KEYS = {
  theme: "wd:theme",
  unit: "wd:unit",
  city: "wd:city",
  favorites: "wd:favorites",
  recents: "wd:recents",
} as const;

let memoryFallback: StorageLike | null = null;

function createMemoryStorage(): StorageLike {
  const items = new Map<string, string>();
  return {
    get length() {
      return items.size;
    },
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
    removeItem: (key) => void items.delete(key),
    key: (index) => Array.from(items.keys())[index] ?? null,
  };
}

/** localStorage, or an in-memory stand-in when the browser blocks it. Browser only. */
export function getStorage(): StorageLike {
  try {
    const storage = window.localStorage;
    storage.getItem("wd:probe");
    return storage;
  } catch {
    memoryFallback ??= createMemoryStorage();
    return memoryFallback;
  }
}

export function readJson(key: string): unknown {
  try {
    const raw = getStorage().getItem(key);
    return raw == null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

export function writeJson(key: string, value: unknown): void {
  try {
    getStorage().setItem(key, JSON.stringify(value));
  } catch {
    // Preferences simply won't persist.
  }
}
