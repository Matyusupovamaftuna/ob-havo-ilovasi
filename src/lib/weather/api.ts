import { z } from "zod";
import type { City, WeatherData } from "./types";

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

export type WeatherApiErrorKind = "network" | "server" | "invalid";

export class WeatherApiError extends Error {
  readonly kind: WeatherApiErrorKind;
  constructor(kind: WeatherApiErrorKind, message: string) {
    super(message);
    this.name = "WeatherApiError";
    this.kind = kind;
  }
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, signal ? { signal } : {});
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new WeatherApiError("network", "Network request failed");
  }
  if (!response.ok) {
    throw new WeatherApiError("server", `Open-Meteo responded with ${response.status}`);
  }
  try {
    return await response.json();
  } catch {
    throw new WeatherApiError("invalid", "Open-Meteo returned an unreadable response");
  }
}

const geocodingSchema = z.object({
  results: z
    .array(
      z.object({
        id: z.number(),
        name: z.string(),
        latitude: z.number(),
        longitude: z.number(),
        country: z.string().optional(),
        admin1: z.string().optional(),
      }),
    )
    .optional(),
});

/** Worldwide city search; an empty array means nothing matched. */
export async function searchCities(query: string, signal?: AbortSignal): Promise<City[]> {
  const params = new URLSearchParams({
    name: query.trim(),
    count: "8",
    language: "uz",
    format: "json",
  });
  const parsed = geocodingSchema.safeParse(await getJson(`${GEOCODING_URL}?${params}`, signal));
  if (!parsed.success) {
    throw new WeatherApiError("invalid", "Unexpected geocoding response");
  }
  return (parsed.data.results ?? []).map((result) => ({
    id: String(result.id),
    name: result.name,
    country: result.country ?? "",
    ...(result.admin1 ? { admin1: result.admin1 } : {}),
    latitude: result.latitude,
    longitude: result.longitude,
  }));
}

const num = z.number();
const nullable = z.number().nullable();

const forecastSchema = z.object({
  timezone: z.string(),
  utc_offset_seconds: num,
  current: z.object({
    time: z.string(),
    temperature_2m: num,
    relative_humidity_2m: num,
    apparent_temperature: num,
    is_day: num,
    weather_code: num,
    pressure_msl: num,
    wind_speed_10m: num,
    wind_direction_10m: num,
    visibility: nullable.optional(),
    precipitation_probability: nullable.optional(),
  }),
  hourly: z.object({
    time: z.array(z.string()),
    temperature_2m: z.array(nullable),
    weather_code: z.array(nullable),
    precipitation_probability: z.array(nullable),
    is_day: z.array(nullable),
  }),
  daily: z.object({
    time: z.array(z.string()),
    weather_code: z.array(nullable),
    temperature_2m_max: z.array(nullable),
    temperature_2m_min: z.array(nullable),
    sunrise: z.array(z.string()),
    sunset: z.array(z.string()),
    precipitation_probability_max: z.array(nullable),
  }),
});

const CURRENT_FIELDS = [
  "temperature_2m",
  "relative_humidity_2m",
  "apparent_temperature",
  "is_day",
  "weather_code",
  "pressure_msl",
  "wind_speed_10m",
  "wind_direction_10m",
  "visibility",
  "precipitation_probability",
].join(",");
const HOURLY_FIELDS = "temperature_2m,weather_code,precipitation_probability,is_day";
const DAILY_FIELDS =
  "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max";

/** Current conditions plus hourly and 7-day forecast, always in °C and m/s. */
export async function fetchForecast(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: CURRENT_FIELDS,
    hourly: HOURLY_FIELDS,
    daily: DAILY_FIELDS,
    timezone: "auto",
    forecast_days: "8",
    wind_speed_unit: "ms",
  });
  const parsed = forecastSchema.safeParse(await getJson(`${FORECAST_URL}?${params}`, signal));
  if (!parsed.success) {
    throw new WeatherApiError("invalid", "Unexpected forecast response");
  }
  const { current, hourly, daily } = parsed.data;

  const hourlyPoints: WeatherData["hourly"] = [];
  hourly.time.forEach((time, index) => {
    const temperature = hourly.temperature_2m[index];
    const weatherCode = hourly.weather_code[index];
    if (temperature == null || weatherCode == null) return;
    hourlyPoints.push({
      time,
      temperature,
      weatherCode,
      precipitationProbability: hourly.precipitation_probability[index] ?? null,
      isDay: hourly.is_day[index] === 1,
    });
  });

  const dailyPoints: WeatherData["daily"] = [];
  daily.time.forEach((date, index) => {
    const weatherCode = daily.weather_code[index];
    const tempMax = daily.temperature_2m_max[index];
    const tempMin = daily.temperature_2m_min[index];
    const sunrise = daily.sunrise[index];
    const sunset = daily.sunset[index];
    if (weatherCode == null || tempMax == null || tempMin == null || !sunrise || !sunset) return;
    dailyPoints.push({
      date,
      weatherCode,
      tempMax,
      tempMin,
      sunrise,
      sunset,
      precipitationProbability: daily.precipitation_probability_max[index] ?? null,
    });
  });

  return {
    timezone: parsed.data.timezone,
    utcOffsetSeconds: parsed.data.utc_offset_seconds,
    current: {
      time: current.time,
      temperature: current.temperature_2m,
      apparentTemperature: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      weatherCode: current.weather_code,
      isDay: current.is_day === 1,
      windSpeed: current.wind_speed_10m,
      windDirection: current.wind_direction_10m,
      pressure: current.pressure_msl,
      visibility: current.visibility ?? null,
      precipitationProbability: current.precipitation_probability ?? null,
    },
    hourly: hourlyPoints,
    daily: dailyPoints,
  };
}
