import { describe, expect, it, vi } from "vitest";
import { CACHE_TTL_MS, cacheKey, loadWeather, type StorageLike } from "@/lib/weather/cache";
import { convertTemperature, selectNextHours } from "@/lib/weather/format";
import type { WeatherData } from "@/lib/weather/types";

function memoryStorage(): StorageLike {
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

function sample(temperature: number): WeatherData {
  return {
    timezone: "Asia/Tashkent",
    utcOffsetSeconds: 18000,
    current: {
      time: "2026-12-16T17:15",
      temperature,
      apparentTemperature: temperature - 3,
      humidity: 85,
      weatherCode: 0,
      isDay: false,
      windSpeed: 1,
      windDirection: 298,
      pressure: 1030,
      visibility: 25000,
      precipitationProbability: 0,
    },
    hourly: [],
    daily: [],
  };
}

const TASHKENT = { latitude: 41.2995, longitude: 69.2401 };

describe("weather cache", () => {
  it("keys entries by city coordinates", () => {
    expect(cacheKey(41.2995, 69.2401)).toBe("wd:weather:41.30,69.24");
    expect(cacheKey(51.5072, -0.1276)).not.toBe(cacheKey(41.2995, 69.2401));
  });

  it("serves a cached response for 15 minutes without a new request", async () => {
    const storage = memoryStorage();
    const fetcher = vi.fn(async () => sample(5));
    let now = 1_000_000;
    const options = { ...TASHKENT, storage, fetcher, now: () => now };

    const first = await loadWeather(options);
    expect(first.source).toBe("network");

    now += CACHE_TTL_MS - 1;
    const second = await loadWeather(options);
    expect(second.source).toBe("cache");
    expect(second.updatedAt).toBe(1_000_000);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("refetches once the 15 minutes have passed", async () => {
    const storage = memoryStorage();
    const fetcher = vi.fn(async () => sample(5));
    let now = 1_000_000;
    const options = { ...TASHKENT, storage, fetcher, now: () => now };

    await loadWeather(options);
    now += CACHE_TTL_MS;
    fetcher.mockResolvedValueOnce(sample(9));
    const result = await loadWeather(options);

    expect(result.source).toBe("network");
    expect(result.data.current.temperature).toBe(9);
    expect(result.updatedAt).toBe(now);
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("refresh bypasses a fresh cache", async () => {
    const storage = memoryStorage();
    const fetcher = vi.fn(async () => sample(5));
    const options = { ...TASHKENT, storage, fetcher, now: () => 1_000_000 };

    await loadWeather(options);
    await loadWeather({ ...options, force: true });
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("falls back to the saved response, marked stale, when the API fails", async () => {
    const storage = memoryStorage();
    let now = 1_000_000;
    await loadWeather({ ...TASHKENT, storage, fetcher: async () => sample(5), now: () => now });

    now += CACHE_TTL_MS + 1;
    const failure = new Error("offline");
    const result = await loadWeather({
      ...TASHKENT,
      storage,
      now: () => now,
      fetcher: async () => {
        throw failure;
      },
    });

    expect(result.source).toBe("stale");
    expect(result.data.current.temperature).toBe(5);
    expect(result.updatedAt).toBe(1_000_000);
    expect(result.error).toBe(failure);
  });

  it("throws instead of inventing data when the API fails and nothing is saved", async () => {
    await expect(
      loadWeather({
        ...TASHKENT,
        storage: memoryStorage(),
        fetcher: async () => {
          throw new Error("offline");
        },
      }),
    ).rejects.toThrow("offline");
  });
});

describe("temperature units", () => {
  it("converts Celsius to Fahrenheit", () => {
    expect(convertTemperature(0, "f")).toBe(32);
    expect(convertTemperature(100, "f")).toBe(212);
    expect(convertTemperature(-40, "f")).toBe(-40);
    expect(convertTemperature(21.4, "c")).toBe(21);
  });
});

describe("hourly forecast window", () => {
  it("starts at the city's current hour and covers 24 hours", () => {
    const hourly = Array.from({ length: 72 }, (_, index) => {
      const day = 16 + Math.floor(index / 24);
      const hour = String(index % 24).padStart(2, "0");
      return {
        time: `2026-12-${day}T${hour}:00`,
        temperature: index,
        weatherCode: 0,
        precipitationProbability: 0,
        isDay: true,
      };
    });
    // 12:17 UTC is 17:17 in Tashkent (UTC+5).
    const hours = selectNextHours(hourly, 18000, Date.UTC(2026, 11, 16, 12, 17));
    expect(hours).toHaveLength(24);
    expect(hours[0]?.time).toBe("2026-12-16T17:00");
    expect(hours[23]?.time).toBe("2026-12-17T16:00");
  });
});
