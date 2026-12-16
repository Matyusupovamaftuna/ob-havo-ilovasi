import { ArrowDown, ArrowUp, Clock, MapPin, RefreshCw, Star } from "lucide-react";
import type { WeatherResult } from "@/lib/weather/cache";
import { describeWeather } from "@/lib/weather/codes";
import {
  cityLocalIso,
  convertTemperature,
  formatLongDate,
  formatTemperature,
  formatUpdated,
  timeOfIso,
  unitSymbol,
} from "@/lib/weather/format";
import type { City, DailyPoint, TemperatureUnit } from "@/lib/weather/types";
import { cn } from "@/lib/utils";
import { IconButton } from "./primitives";
import { cityCaption } from "./SearchBar";
import { WeatherIcon } from "./WeatherIcon";

const SOURCE_LABEL: Record<WeatherResult["source"], string> = {
  network: "Jonli maʼlumot",
  cache: "Keshdan olindi",
  stale: "Saqlangan maʼlumot",
};

interface CurrentWeatherProps {
  city: City;
  result: WeatherResult;
  today: DailyPoint | undefined;
  unit: TemperatureUnit;
  now: number;
  isFavorite: boolean;
  refreshing: boolean;
  onToggleFavorite: () => void;
  onRefresh: () => void;
}

export function CurrentWeather({
  city,
  result,
  today,
  unit,
  now,
  isFavorite,
  refreshing,
  onToggleFavorite,
  onRefresh,
}: CurrentWeatherProps) {
  const { data, updatedAt, source } = result;
  const { current } = data;
  const description = describeWeather(current.weatherCode);
  const localIso = cityLocalIso(data.utcOffsetSeconds, now);
  const caption = cityCaption(city) || data.timezone.replaceAll("_", " ");

  return (
    <section
      aria-label="Joriy ob-havo"
      className="hero-surface relative overflow-clip rounded-3xl p-6 sm:p-8"
    >
      <div
        aria-hidden
        className="animate-drift pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-hero-foreground/15 blur-3xl"
      />

      <div className="relative grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
        <div className="min-w-0">
          <h1 className="flex items-center gap-2 font-display text-2xl font-medium tracking-tight sm:text-3xl">
            <MapPin aria-hidden className="size-6 shrink-0" />
            <span className="truncate">{city.name}</span>
          </h1>
          <p className="mt-1 truncate text-sm text-hero-foreground/80">{caption}</p>
          <p className="mt-3 flex flex-wrap items-center gap-x-2 text-sm font-medium text-hero-foreground/90">
            <Clock aria-hidden className="size-4" />
            <span>{formatLongDate(localIso)}</span>
            <span aria-hidden>·</span>
            <span data-testid="local-time">{timeOfIso(localIso)}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <IconButton
            surface="hero"
            label={isFavorite ? "Sevimlilardan olib tashlash" : "Sevimlilarga qoʻshish"}
            aria-pressed={isFavorite}
            onClick={onToggleFavorite}
          >
            <Star aria-hidden className={cn("size-5", isFavorite && "fill-sun text-sun")} />
          </IconButton>
          <IconButton surface="hero" label="Yangilash" onClick={onRefresh} disabled={refreshing}>
            <RefreshCw aria-hidden className={cn("size-5", refreshing && "animate-spin")} />
          </IconButton>
        </div>
      </div>

      <div className="relative mt-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p
            data-testid="current-temperature"
            className="flex items-start font-display text-8xl leading-none font-extralight tracking-tighter sm:text-9xl"
          >
            {convertTemperature(current.temperature, unit)}
            <span className="mt-2 text-3xl font-light tracking-normal sm:mt-3 sm:text-4xl">
              {unitSymbol(unit)}
            </span>
          </p>
          <p className="mt-4 text-xl font-semibold">{description.label}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-hero-foreground/85">
            <span>Sezilishi: {formatTemperature(current.apparentTemperature, unit)}</span>
            {today ? (
              <>
                <span className="inline-flex items-center gap-1">
                  <ArrowUp aria-hidden className="size-4" />
                  <span className="sr-only">Eng yuqori</span>
                  {formatTemperature(today.tempMax, unit)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <ArrowDown aria-hidden className="size-4" />
                  <span className="sr-only">Eng past</span>
                  {formatTemperature(today.tempMin, unit)}
                </span>
              </>
            ) : null}
          </p>
        </div>
        <WeatherIcon
          code={current.weatherCode}
          isDay={current.isDay}
          plain
          className="animate-float size-28 drop-shadow-lg sm:size-36"
        />
      </div>

      <div className="relative mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-hero-foreground/20 pt-4 text-sm">
        <p className="text-hero-foreground/85">
          Oxirgi yangilanish:{" "}
          <span data-testid="last-updated" className="font-semibold text-hero-foreground">
            {formatUpdated(updatedAt, now)}
          </span>
        </p>
        <span
          data-testid="data-source"
          className="inline-flex items-center gap-2 rounded-full bg-hero-foreground/15 px-3 py-1 text-xs font-semibold"
        >
          <span
            aria-hidden
            className={cn(
              "size-2 rounded-full",
              source === "stale" ? "bg-sun" : "bg-hero-foreground",
            )}
          />
          {SOURCE_LABEL[source]}
        </span>
      </div>
    </section>
  );
}
