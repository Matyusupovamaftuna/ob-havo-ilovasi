import type { DailyPoint, HourlyPoint, TemperatureUnit } from "./types";

const WEEKDAYS = ["Yakshanba", "Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"];
const MONTHS = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avgust",
  "sentabr",
  "oktabr",
  "noyabr",
  "dekabr",
];
const DIRECTIONS = [
  "Shimol",
  "Shimoli-sharq",
  "Sharq",
  "Janubi-sharq",
  "Janub",
  "Janubi-gʻarb",
  "Gʻarb",
  "Shimoli-gʻarb",
];

export function celsiusToFahrenheit(celsius: number): number {
  return (celsius * 9) / 5 + 32;
}

/** Whole degrees in the chosen unit; the API value is always °C. */
export function convertTemperature(celsius: number, unit: TemperatureUnit): number {
  const rounded = Math.round(unit === "f" ? celsiusToFahrenheit(celsius) : celsius);
  return rounded === 0 ? 0 : rounded; // avoids "-0"
}

export function formatTemperature(celsius: number, unit: TemperatureUnit): string {
  return `${convertTemperature(celsius, unit)}°`;
}

export function unitSymbol(unit: TemperatureUnit): string {
  return unit === "f" ? "°F" : "°C";
}

export function windDirectionLabel(degrees: number): string {
  const index = Math.round((((degrees % 360) + 360) % 360) / 45) % 8;
  return DIRECTIONS[index] ?? "";
}

const pad = (value: number) => String(value).padStart(2, "0");

/** The city's wall-clock time as "YYYY-MM-DDTHH:mm", the format Open-Meteo uses. */
export function cityLocalIso(utcOffsetSeconds: number, nowMs: number): string {
  return new Date(nowMs + utcOffsetSeconds * 1000).toISOString().slice(0, 16);
}

/** "2026-12-16T17:15" -> "17:15" */
export function timeOfIso(iso: string): string {
  return iso.slice(11, 16);
}

function partsOfDate(date: string) {
  const parsed = new Date(`${date.slice(0, 10)}T00:00:00Z`);
  return {
    weekday: WEEKDAYS[parsed.getUTCDay()] ?? "",
    day: parsed.getUTCDate(),
    month: MONTHS[parsed.getUTCMonth()] ?? "",
  };
}

/** "Chorshanba, 16-dekabr" */
export function formatLongDate(iso: string): string {
  const { weekday, day, month } = partsOfDate(iso);
  return `${weekday}, ${day}-${month}`;
}

export function formatShortDate(iso: string): string {
  const { day, month } = partsOfDate(iso);
  return `${day}-${month}`;
}

export function dayLabel(date: string, today: string): string {
  if (date === today) return "Bugun";
  const tomorrow = new Date(`${today}T00:00:00Z`);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  if (date === tomorrow.toISOString().slice(0, 10)) return "Ertaga";
  return partsOfDate(date).weekday;
}

/** Hours from the current one onwards, so an older cached response never shows past hours. */
export function selectNextHours(
  hourly: HourlyPoint[],
  utcOffsetSeconds: number,
  nowMs: number,
  count = 24,
): HourlyPoint[] {
  const currentHour = `${cityLocalIso(utcOffsetSeconds, nowMs).slice(0, 13)}:00`;
  const start = hourly.findIndex((point) => point.time >= currentHour);
  return start === -1 ? [] : hourly.slice(start, start + count);
}

export function selectNextDays(
  daily: DailyPoint[],
  utcOffsetSeconds: number,
  nowMs: number,
  count = 7,
): DailyPoint[] {
  const today = cityLocalIso(utcOffsetSeconds, nowMs).slice(0, 10);
  return daily.filter((day) => day.date >= today).slice(0, count);
}

/** Time of the last update in the visitor's own clock, with how long ago it was. */
export function formatUpdated(updatedAt: number, nowMs: number): string {
  const date = new Date(updatedAt);
  const clock = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  const minutes = Math.max(0, Math.floor((nowMs - updatedAt) / 60_000));
  if (minutes < 1) return `${clock} (hozirgina)`;
  if (minutes < 60) return `${clock} (${minutes} daqiqa oldin)`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${clock} (${hours} soat oldin)`;
  return `${date.getDate()}-${MONTHS[date.getMonth()] ?? ""}, ${clock}`;
}

export function formatVisibility(metres: number | null): string {
  if (metres == null) return "—";
  const km = metres / 1000;
  return `${km >= 10 ? Math.round(km) : km.toFixed(1)} km`;
}

export function formatPercent(value: number | null): string {
  return value == null ? "—" : `${Math.round(value)}%`;
}
