import { Droplet } from "lucide-react";
import { describeWeather } from "@/lib/weather/codes";
import { formatPercent, formatTemperature, timeOfIso } from "@/lib/weather/format";
import type { HourlyPoint, TemperatureUnit } from "@/lib/weather/types";
import { cn } from "@/lib/utils";
import { GlassCard, SectionTitle } from "./primitives";
import { WeatherIcon } from "./WeatherIcon";

export function HourlyForecast({ hours, unit }: { hours: HourlyPoint[]; unit: TemperatureUnit }) {
  return (
    <GlassCard aria-label="Soatlik prognoz">
      <SectionTitle hint="Keyingi 24 soat">Soatlik prognoz</SectionTitle>
      {hours.length === 0 ? (
        <p className="text-sm text-muted-foreground">Soatlik maʼlumot mavjud emas.</p>
      ) : (
        <ul className="scrollbar-thin -mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
          {hours.map((hour, index) => (
            <li
              key={hour.time}
              title={describeWeather(hour.weatherCode).label}
              className={cn(
                "flex w-[4.5rem] shrink-0 flex-col items-center gap-2 rounded-2xl px-2 py-3 text-center",
                index === 0 ? "bg-primary text-primary-foreground" : "bg-card/40",
              )}
            >
              <span className="text-xs font-semibold">
                {index === 0 ? "Hozir" : timeOfIso(hour.time)}
              </span>
              <WeatherIcon
                code={hour.weatherCode}
                isDay={hour.isDay}
                plain={index === 0}
                className="size-7"
              />
              <span className="font-display text-lg font-medium">
                {formatTemperature(hour.temperature, unit)}
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 text-xs",
                  index === 0 ? "text-primary-foreground/85" : "text-muted-foreground",
                )}
              >
                <Droplet aria-hidden className="size-3" />
                <span className="sr-only">Yogʻin ehtimoli</span>
                {formatPercent(hour.precipitationProbability)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </GlassCard>
  );
}
