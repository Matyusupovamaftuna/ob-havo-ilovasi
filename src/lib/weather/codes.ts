export type WeatherKind =
  | "clear"
  | "mostly-clear"
  | "partly-cloudy"
  | "cloudy"
  | "fog"
  | "drizzle"
  | "rain"
  | "showers"
  | "snow"
  | "thunder"
  | "unknown";

interface WeatherDescription {
  label: string;
  kind: WeatherKind;
}

// WMO weather interpretation codes used by Open-Meteo.
const CODES: Record<number, WeatherDescription> = {
  0: { label: "Ochiq osmon", kind: "clear" },
  1: { label: "Asosan ochiq", kind: "mostly-clear" },
  2: { label: "Qisman bulutli", kind: "partly-cloudy" },
  3: { label: "Bulutli", kind: "cloudy" },
  45: { label: "Tuman", kind: "fog" },
  48: { label: "Qirovli tuman", kind: "fog" },
  51: { label: "Yengil shivalama", kind: "drizzle" },
  53: { label: "Oʻrtacha shivalama", kind: "drizzle" },
  55: { label: "Kuchli shivalama", kind: "drizzle" },
  56: { label: "Muzlovchi yengil shivalama", kind: "drizzle" },
  57: { label: "Muzlovchi kuchli shivalama", kind: "drizzle" },
  61: { label: "Yengil yomgʻir", kind: "rain" },
  63: { label: "Oʻrtacha yomgʻir", kind: "rain" },
  65: { label: "Kuchli yomgʻir", kind: "rain" },
  66: { label: "Muzlovchi yengil yomgʻir", kind: "rain" },
  67: { label: "Muzlovchi kuchli yomgʻir", kind: "rain" },
  71: { label: "Yengil qor", kind: "snow" },
  73: { label: "Oʻrtacha qor", kind: "snow" },
  75: { label: "Kuchli qor", kind: "snow" },
  77: { label: "Qor donalari", kind: "snow" },
  80: { label: "Yengil jala", kind: "showers" },
  81: { label: "Oʻrtacha jala", kind: "showers" },
  82: { label: "Kuchli jala", kind: "showers" },
  85: { label: "Yengil qor yogʻishi", kind: "snow" },
  86: { label: "Kuchli qor yogʻishi", kind: "snow" },
  95: { label: "Momaqaldiroq", kind: "thunder" },
  96: { label: "Doʻl bilan momaqaldiroq", kind: "thunder" },
  99: { label: "Kuchli doʻl bilan momaqaldiroq", kind: "thunder" },
};

export function describeWeather(code: number): WeatherDescription {
  return CODES[code] ?? { label: "Nomaʼlum holat", kind: "unknown" };
}
