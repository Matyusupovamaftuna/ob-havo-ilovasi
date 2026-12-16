import { z } from "zod";

export const citySchema = z.object({
  id: z.string(),
  name: z.string(),
  country: z.string(),
  admin1: z.string().optional(),
  latitude: z.number(),
  longitude: z.number(),
  isCurrentLocation: z.boolean().optional(),
});
export type City = z.infer<typeof citySchema>;

const nullableNumber = z.number().nullable();

export const weatherDataSchema = z.object({
  timezone: z.string(),
  utcOffsetSeconds: z.number(),
  current: z.object({
    time: z.string(),
    temperature: z.number(),
    apparentTemperature: z.number(),
    humidity: z.number(),
    weatherCode: z.number(),
    isDay: z.boolean(),
    windSpeed: z.number(),
    windDirection: z.number(),
    pressure: z.number(),
    visibility: nullableNumber,
    precipitationProbability: nullableNumber,
  }),
  hourly: z.array(
    z.object({
      time: z.string(),
      temperature: z.number(),
      weatherCode: z.number(),
      precipitationProbability: nullableNumber,
      isDay: z.boolean(),
    }),
  ),
  daily: z.array(
    z.object({
      date: z.string(),
      weatherCode: z.number(),
      tempMax: z.number(),
      tempMin: z.number(),
      sunrise: z.string(),
      sunset: z.string(),
      precipitationProbability: nullableNumber,
    }),
  ),
});
export type WeatherData = z.infer<typeof weatherDataSchema>;
export type HourlyPoint = WeatherData["hourly"][number];
export type DailyPoint = WeatherData["daily"][number];

export type TemperatureUnit = "c" | "f";
