import { useCallback, useEffect, useRef, useState } from "react";
import { WeatherApiError } from "@/lib/weather/api";
import { CACHE_TTL_MS, loadWeather, type WeatherResult } from "@/lib/weather/cache";
import { getStorage } from "@/lib/weather/storage";

const STALE_RETRY_MS = 60_000;

export interface WeatherState {
  status: "idle" | "loading" | "ready" | "error";
  result: WeatherResult | null;
  /** Friendly message: the reason for the error screen or for showing saved data. */
  error: string | null;
  refreshing: boolean;
}

const IDLE: WeatherState = { status: "idle", result: null, error: null, refreshing: false };

export function describeApiError(error: unknown): string {
  if (error instanceof WeatherApiError) {
    if (error.kind === "network") {
      return "Internetga ulanib boʻlmadi. Aloqani tekshirib, qayta urinib koʻring.";
    }
    if (error.kind === "server") {
      return "Ob-havo xizmati vaqtincha ishlamayapti. Birozdan soʻng qayta urinib koʻring.";
    }
    return "Ob-havo xizmatidan kutilmagan javob keldi. Qayta urinib koʻring.";
  }
  return "Nomaʼlum xatolik yuz berdi. Qayta urinib koʻring.";
}

/** Weather for a pair of coordinates, cache-first, refreshed when the cache expires. */
export function useWeather(coords: { latitude: number; longitude: number } | null) {
  const [state, setState] = useState<WeatherState>(IDLE);
  const requestId = useRef(0);
  const latitude = coords?.latitude;
  const longitude = coords?.longitude;

  const load = useCallback(
    async (options: { force: boolean; background: boolean }) => {
      if (latitude === undefined || longitude === undefined) return;
      const id = (requestId.current += 1);
      setState((previous) =>
        options.background && previous.result
          ? { ...previous, refreshing: true }
          : { status: "loading", result: null, error: null, refreshing: false },
      );
      try {
        const result = await loadWeather({
          latitude,
          longitude,
          force: options.force,
          storage: getStorage(),
        });
        if (id !== requestId.current) return;
        setState({
          status: "ready",
          result,
          error: result.source === "stale" ? describeApiError(result.error) : null,
          refreshing: false,
        });
      } catch (error) {
        if (id !== requestId.current) return;
        setState({
          status: "error",
          result: null,
          error: describeApiError(error),
          refreshing: false,
        });
      }
    },
    [latitude, longitude],
  );

  useEffect(() => {
    void load({ force: false, background: false });
  }, [load]);

  // Refetch as soon as the cached entry expires; retry sooner while showing stale data.
  const result = state.result;
  useEffect(() => {
    if (!result) return;
    const delay =
      result.source === "stale"
        ? STALE_RETRY_MS
        : Math.max(result.updatedAt + CACHE_TTL_MS - Date.now(), 1_000);
    const timer = window.setTimeout(() => {
      if (!document.hidden) void load({ force: false, background: true });
    }, delay);
    return () => window.clearTimeout(timer);
  }, [result, load]);

  // Coming back to the tab or back online: the cache check decides whether to fetch.
  useEffect(() => {
    const recheck = () => {
      if (!document.hidden) void load({ force: false, background: true });
    };
    document.addEventListener("visibilitychange", recheck);
    window.addEventListener("online", recheck);
    return () => {
      document.removeEventListener("visibilitychange", recheck);
      window.removeEventListener("online", recheck);
    };
  }, [load]);

  const refresh = useCallback(() => load({ force: true, background: true }), [load]);
  const retry = useCallback(() => load({ force: true, background: false }), [load]);

  return { ...state, refresh, retry };
}
