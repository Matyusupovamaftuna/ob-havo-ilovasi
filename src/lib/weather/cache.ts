import { z } from "zod";
import { fetchForecast } from "./api";
import { weatherDataSchema, type WeatherData } from "./types";

export const CACHE_TTL_MS = 15 * 60 * 1000;
const CACHE_PREFIX = "wd:weather:";
/** Entries older than this are dropped; they are too old to be a useful fallback. */
const MAX_FALLBACK_AGE_MS = 24 * 60 * 60 * 1000;

export type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem" | "key" | "length">;

const entrySchema = z.object({ savedAt: z.number(), data: weatherDataSchema });
export type CacheEntry = z.infer<typeof entrySchema>;

export interface WeatherResult {
  data: WeatherData;
  /** When the data was fetched from the API. */
  updatedAt: number;
  /** network: just fetched; cache: still fresh; stale: expired, shown because the API failed. */
  source: "network" | "cache" | "stale";
  /** Set with source "stale": the failure that kept us on old data. */
  error?: unknown;
}

/** Coordinates rounded to ~1 km, so the same city always maps to one entry. */
export function cacheKey(latitude: number, longitude: number): string {
  return `${CACHE_PREFIX}${latitude.toFixed(2)},${longitude.toFixed(2)}`;
}

export function readCache(storage: StorageLike, key: string): CacheEntry | null {
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    const parsed = entrySchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      storage.removeItem(key);
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

function pruneOldEntries(storage: StorageLike, now: number): void {
  const expired: string[] = [];
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (!key || !key.startsWith(CACHE_PREFIX)) continue;
    const entry = readCache(storage, key);
    if (entry && now - entry.savedAt > MAX_FALLBACK_AGE_MS) expired.push(key);
  }
  expired.forEach((key) => storage.removeItem(key));
}

export function writeCache(storage: StorageLike, key: string, data: WeatherData, now: number) {
  try {
    pruneOldEntries(storage, now);
    storage.setItem(key, JSON.stringify({ savedAt: now, data } satisfies CacheEntry));
  } catch {
    // Storage full or blocked: the app still works, only without caching.
  }
}

export function isFresh(entry: CacheEntry, now: number): boolean {
  return now - entry.savedAt < CACHE_TTL_MS;
}

const inFlight = new Map<string, Promise<WeatherData>>();

export interface LoadWeatherOptions {
  latitude: number;
  longitude: number;
  storage: StorageLike;
  /** Skip the freshness check (the refresh button). */
  force?: boolean;
  now?: () => number;
  fetcher?: (latitude: number, longitude: number) => Promise<WeatherData>;
}

/**
 * Cache-first weather loading: a fresh entry is returned without a request, an expired
 * one is refetched, and when the request fails the last saved entry is returned as stale.
 * Throws only when there is nothing real to show.
 */
export async function loadWeather(options: LoadWeatherOptions): Promise<WeatherResult> {
  const { latitude, longitude, storage, force = false } = options;
  const now = options.now ?? Date.now;
  const fetcher = options.fetcher ?? fetchForecast;
  const key = cacheKey(latitude, longitude);

  const cached = readCache(storage, key);
  if (cached && !force && isFresh(cached, now())) {
    return { data: cached.data, updatedAt: cached.savedAt, source: "cache" };
  }

  let request = inFlight.get(key);
  if (!request) {
    request = fetcher(latitude, longitude).finally(() => inFlight.delete(key));
    inFlight.set(key, request);
  }

  try {
    const data = await request;
    const savedAt = now();
    writeCache(storage, key, data, savedAt);
    return { data, updatedAt: savedAt, source: "network" };
  } catch (error) {
    if (cached) {
      return { data: cached.data, updatedAt: cached.savedAt, source: "stale", error };
    }
    throw error;
  }
}
