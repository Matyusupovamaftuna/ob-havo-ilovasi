import { Droplet } from "lucide-react";
import { describeWeather } from "@/lib/weather/codes";
import { dayLabel, formatPercent, formatShortDate, formatTemperature } from "@/lib/weather/format";
import type { DailyPoint, TemperatureUnit } from "@/lib/weather/types";
import { GlassCard, SectionTitle } from "./primitives";
import { WeatherIcon } from "./WeatherIcon";

export function WeeklyForecast({
  days,
  today,
  unit,
}: {
  days: DailyPoint[];
  today: string;
  unit: TemperatureUnit;
}) {
  const weekMin = Math.min(...days.map((day) => day.tempMin));
  const weekMax = Math.max(...days.map((day) => day.tempMax));
  const span = Math.max(weekMax - weekMin, 1);

  return (
    <GlassCard aria-label="Haftalik prognoz">
      <SectionTitle hint="7 kun">Haftalik prognoz</SectionTitle>
      {days.length === 0 ? (
        <p className="text-sm text-muted-foreground">Haftalik maʼlumot mavjud emas.</p>
      ) : (
        <ul className="divide-y divide-border">
          {days.map((day) => (
            <li
              key={day.date}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 py-3 first:pt-0 last:pb-0"
            >
              <div className="flex min-w-0 items-center gap-3">
                <WeatherIcon code={day.weatherCode} className="size-7" />
                <div className="min-w-0">
                  <p className="truncate font-semibold">
                    {dayLabel(day.date, today)}
                    <span className="ml-2 text-xs font-normal text-muted-foreground">
                      {formatShortDate(day.date)}
                    </span>
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {describeWeather(day.weatherCode).label}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-rain">
                <Droplet aria-hidden className="size-3.5" />
                <span className="sr-only">Yogʻin ehtimoli</span>
                {formatPercent(day.precipitationProbability)}
              </span>
              <div className="col-span-2 flex items-center gap-3 text-sm">
                <span className="w-9 text-right text-muted-foreground">
                  <span className="sr-only">Eng past </span>
                  {formatTemperature(day.tempMin, unit)}
                </span>
                <div aria-hidden className="relative h-1.5 flex-1 rounded-full bg-muted">
                  <div
                    className="absolute inset-y-0 rounded-full bg-linear-to-r from-chart-2 to-chart-3"
                    style={{
                      left: `${((day.tempMin - weekMin) / span) * 100}%`,
                      right: `${((weekMax - day.tempMax) / span) * 100}%`,
                    }}
                  />
                </div>
                <span className="w-9 font-semibold">
                  <span className="sr-only">Eng yuqori </span>
                  {formatTemperature(day.tempMax, unit)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </GlassCard>
  );
}
