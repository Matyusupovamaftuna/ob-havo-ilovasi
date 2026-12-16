import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CloudSun, Loader2, LocateFixed, Moon, Sun } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { CityLists } from "@/components/weather/CityLists";
import { CurrentWeather } from "@/components/weather/CurrentWeather";
import { HourlyForecast } from "@/components/weather/HourlyForecast";
import { IconButton, SegmentedControl } from "@/components/weather/primitives";
import { SearchBar } from "@/components/weather/SearchBar";
import { StaleBanner, WeatherError, WeatherSkeleton } from "@/components/weather/StateViews";
import { StatGrid } from "@/components/weather/StatGrid";
import { TemperatureChart } from "@/components/weather/TemperatureChart";
import { WeeklyForecast } from "@/components/weather/WeeklyForecast";
import { useNow } from "@/hooks/use-now";
import { useStoredState } from "@/hooks/use-stored-state";
import { useWeather } from "@/hooks/use-weather";
import { cityLocalIso, selectNextDays, selectNextHours } from "@/lib/weather/format";
import { STORAGE_KEYS, writeJson } from "@/lib/weather/storage";
import { citySchema, type City, type TemperatureUnit } from "@/lib/weather/types";

const TITLE = "Weather Dashboard — jonli ob-havo va 7 kunlik prognoz";
const DESCRIPTION =
  "Dunyo shaharlari uchun jonli ob-havo: harorat, namlik, shamol, bosim, soatlik va 7 kunlik prognoz.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

/** Shown on a first visit, before the visitor has picked a city. */
const DEFAULT_CITY: City = {
  id: "1512569",
  name: "Toshkent",
  country: "Oʻzbekiston",
  latitude: 41.26465,
  longitude: 69.21627,
};
const MAX_RECENTS = 6;

const parseCity = (raw: unknown) => citySchema.safeParse(raw).data;
const parseCities = (raw: unknown) => z.array(citySchema).safeParse(raw).data;
const parseUnit = (raw: unknown): TemperatureUnit | undefined =>
  raw === "c" || raw === "f" ? raw : undefined;

function geolocationMessage(error: GeolocationPositionError): string {
  if (error.code === error.PERMISSION_DENIED) {
    return "Joylashuvga ruxsat berilmadi. Brauzer sozlamalarida ruxsat bering.";
  }
  if (error.code === error.TIMEOUT) {
    return "Joylashuvni aniqlash juda uzoq davom etdi. Qayta urinib koʻring.";
  }
  return "Joylashuvni aniqlab boʻlmadi. Qayta urinib koʻring.";
}

function Index() {
  const [city, setCity, cityReady] = useStoredState<City>(
    STORAGE_KEYS.city,
    DEFAULT_CITY,
    parseCity,
  );
  const [unit, setUnit] = useStoredState<TemperatureUnit>(STORAGE_KEYS.unit, "c", parseUnit);
  const [favorites, setFavorites] = useStoredState<City[]>(STORAGE_KEYS.favorites, [], parseCities);
  const [recents, setRecents] = useStoredState<City[]>(STORAGE_KEYS.recents, [], parseCities);
  const [isDark, setIsDark] = useState(false);
  const [locating, setLocating] = useState(false);
  const now = useNow();

  // Wait for the saved city, so a returning visitor never triggers a request for the default.
  const weather = useWeather(cityReady ? city : null);

  // The inline script in the document head has already applied the saved theme.
  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    document.documentElement.classList.toggle("dark", next);
    writeJson(STORAGE_KEYS.theme, next ? "dark" : "light");
    setIsDark(next);
  };

  const selectFromSearch = useCallback(
    (selected: City) => {
      setCity(selected);
      setRecents((previous) =>
        [selected, ...previous.filter((item) => item.id !== selected.id)].slice(0, MAX_RECENTS),
      );
    },
    [setCity, setRecents],
  );

  const isFavorite = favorites.some((item) => item.id === city.id);
  const toggleFavorite = () => {
    setFavorites((previous) =>
      previous.some((item) => item.id === city.id)
        ? previous.filter((item) => item.id !== city.id)
        : [city, ...previous],
    );
    toast.success(
      isFavorite
        ? `${city.name} sevimlilardan olib tashlandi`
        : `${city.name} sevimlilarga qoʻshildi`,
    );
  };

  const locate = () => {
    if (!("geolocation" in navigator)) {
      toast.error("Brauzeringiz joylashuvni aniqlashni qoʻllab-quvvatlamaydi.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCity({
          id: `geo:${latitude.toFixed(2)},${longitude.toFixed(2)}`,
          name: "Mening joylashuvim",
          country: "",
          latitude,
          longitude,
          isCurrentLocation: true,
        });
        setLocating(false);
      },
      (error) => {
        toast.error(geolocationMessage(error));
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 5 * 60_000 },
    );
  };

  const { result } = weather;
  const offset = result?.data.utcOffsetSeconds ?? 0;
  const hours = result ? selectNextHours(result.data.hourly, offset, now) : [];
  const days = result ? selectNextDays(result.data.daily, offset, now) : [];
  const todayDate = cityLocalIso(offset, now).slice(0, 10);
  const today = days.find((day) => day.date === todayDate);

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="animate-drift absolute -top-32 -right-24 size-[28rem] rounded-full bg-orb-a blur-3xl" />
        <div className="animate-drift absolute top-1/3 -left-40 size-[32rem] rounded-full bg-orb-b blur-3xl [animation-delay:-8s]" />
        <div className="animate-drift absolute -bottom-40 left-1/2 size-[30rem] rounded-full bg-orb-c blur-3xl [animation-delay:-14s]" />
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 pt-5 pb-10 sm:px-6 lg:px-8">
        <header className="relative z-30 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="hero-surface flex size-11 shrink-0 items-center justify-center rounded-2xl">
              <CloudSun aria-hidden className="size-6" />
            </span>
            <div className="min-w-0">
              <p className="font-display text-base leading-none font-semibold tracking-tight sm:truncate sm:text-lg sm:leading-tight">
                Weather Dashboard
              </p>
              <p className="hidden truncate text-xs text-muted-foreground sm:block">
                Ob-havo maʼlumotlari
              </p>
            </div>
          </div>

          <div className="order-last col-span-2 lg:order-none lg:col-span-1 lg:mx-auto lg:w-full lg:max-w-xl">
            <SearchBar onSelect={selectFromSearch} />
          </div>

          <div className="flex items-center gap-2">
            <IconButton label="Mening joylashuvim" onClick={locate} disabled={locating}>
              {locating ? (
                <Loader2 aria-hidden className="size-5 animate-spin" />
              ) : (
                <LocateFixed aria-hidden className="size-5" />
              )}
            </IconButton>
            <SegmentedControl
              label="Harorat birligi"
              value={unit}
              onChange={setUnit}
              options={[
                { value: "c", label: "°C" },
                { value: "f", label: "°F" },
              ]}
            />
            <IconButton
              label={isDark ? "Yorugʻ rejimga oʻtish" : "Tungi rejimga oʻtish"}
              onClick={toggleTheme}
            >
              {isDark ? (
                <Sun aria-hidden className="size-5" />
              ) : (
                <Moon aria-hidden className="size-5" />
              )}
            </IconButton>
          </div>
        </header>

        <main className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="min-w-0 space-y-5">
            {weather.status === "error" ? (
              <WeatherError
                message={weather.error ?? "Qayta urinib koʻring."}
                onRetry={() => void weather.retry()}
              />
            ) : null}

            {weather.status === "idle" || weather.status === "loading" ? <WeatherSkeleton /> : null}

            {weather.status === "ready" && result ? (
              <div
                key={city.id}
                className="animate-in fade-in slide-in-from-bottom-2 space-y-5 duration-500"
              >
                {result.source === "stale" && weather.error ? (
                  <StaleBanner
                    message={weather.error}
                    retrying={weather.refreshing}
                    onRetry={() => void weather.refresh()}
                  />
                ) : null}
                <CurrentWeather
                  city={city}
                  result={result}
                  today={today}
                  unit={unit}
                  now={now}
                  isFavorite={isFavorite}
                  refreshing={weather.refreshing}
                  onToggleFavorite={toggleFavorite}
                  onRefresh={() => void weather.refresh()}
                />
                <StatGrid current={result.data.current} today={today} unit={unit} />
                <HourlyForecast hours={hours} unit={unit} />
                <TemperatureChart hours={hours} days={days} today={todayDate} unit={unit} />
              </div>
            ) : null}
          </div>

          <aside className="min-w-0 space-y-5">
            {weather.status === "ready" && result ? (
              <WeeklyForecast days={days} today={todayDate} unit={unit} />
            ) : null}
            <CityLists
              favorites={favorites}
              recents={recents}
              activeId={city.id}
              onSelect={setCity}
              onRemoveFavorite={(removed) =>
                setFavorites((previous) => previous.filter((item) => item.id !== removed.id))
              }
              onRemoveRecent={(removed) =>
                setRecents((previous) => previous.filter((item) => item.id !== removed.id))
              }
              onClearRecents={() => setRecents([])}
            />
          </aside>
        </main>

        <footer className="mt-8 text-center text-xs text-muted-foreground">
          Maʼlumotlar manbai:{" "}
          <a
            href="https://open-meteo.com/"
            target="_blank"
            rel="noreferrer"
            className="font-semibold underline-offset-4 hover:underline"
          >
            Open-Meteo
          </a>
          . Maʼlumotlar har 15 daqiqada yangilanadi.
        </footer>
      </div>
    </div>
  );
}
