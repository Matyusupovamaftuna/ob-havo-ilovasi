import type { ReactNode } from "react";
import {
  Droplets,
  Eye,
  Gauge,
  Navigation,
  Sunrise,
  Sunset,
  Thermometer,
  Umbrella,
  Wind,
} from "lucide-react";
import {
  formatPercent,
  formatTemperature,
  formatVisibility,
  timeOfIso,
  windDirectionLabel,
} from "@/lib/weather/format";
import type { DailyPoint, TemperatureUnit, WeatherData } from "@/lib/weather/types";

function Stat({
  icon,
  label,
  value,
  detail,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  detail?: ReactNode;
}) {
  return (
    <div className="glass rounded-2xl p-4 transition-transform duration-200 hover:-translate-y-0.5">
      <dt className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        <span className="text-primary">{icon}</span>
        {label}
      </dt>
      <dd className="mt-2 font-display text-2xl font-medium tracking-tight">{value}</dd>
      {detail ? <dd className="mt-0.5 truncate text-xs text-muted-foreground">{detail}</dd> : null}
    </div>
  );
}

export function StatGrid({
  current,
  today,
  unit,
}: {
  current: WeatherData["current"];
  today: DailyPoint | undefined;
  unit: TemperatureUnit;
}) {
  const icon = "size-4";
  return (
    <dl aria-label="Batafsil koʻrsatkichlar" className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <Stat
        icon={<Thermometer aria-hidden className={icon} />}
        label="Sezilishi"
        value={formatTemperature(current.apparentTemperature, unit)}
        detail={`Haqiqiy: ${formatTemperature(current.temperature, unit)}`}
      />
      <Stat
        icon={<Droplets aria-hidden className={icon} />}
        label="Namlik"
        value={`${Math.round(current.humidity)}%`}
        detail="Nisbiy namlik"
      />
      <Stat
        icon={<Wind aria-hidden className={icon} />}
        label="Shamol"
        value={
          <span className="inline-flex items-baseline gap-1">
            {current.windSpeed.toFixed(1)}
            <span className="text-sm font-normal text-muted-foreground">m/s</span>
          </span>
        }
        detail={
          <span className="inline-flex items-center gap-1">
            <Navigation
              aria-hidden
              className="size-3"
              // The arrow points where the wind blows to; the API gives where it comes from.
              style={{ transform: `rotate(${current.windDirection + 180 - 45}deg)` }}
            />
            {windDirectionLabel(current.windDirection)}dan
          </span>
        }
      />
      <Stat
        icon={<Gauge aria-hidden className={icon} />}
        label="Bosim"
        value={
          <span className="inline-flex items-baseline gap-1">
            {Math.round(current.pressure)}
            <span className="text-sm font-normal text-muted-foreground">gPa</span>
          </span>
        }
        detail="Dengiz sathida"
      />
      <Stat
        icon={<Eye aria-hidden className={icon} />}
        label="Koʻrinish"
        value={formatVisibility(current.visibility)}
        detail="Koʻrish masofasi"
      />
      <Stat
        icon={<Umbrella aria-hidden className={icon} />}
        label="Yogʻin ehtimoli"
        value={formatPercent(current.precipitationProbability)}
        detail={today ? `Bugun: ${formatPercent(today.precipitationProbability)} gacha` : undefined}
      />
      <Stat
        icon={<Sunrise aria-hidden className={icon} />}
        label="Quyosh chiqishi"
        value={today ? timeOfIso(today.sunrise) : "—"}
        detail="Mahalliy vaqt"
      />
      <Stat
        icon={<Sunset aria-hidden className={icon} />}
        label="Quyosh botishi"
        value={today ? timeOfIso(today.sunset) : "—"}
        detail="Mahalliy vaqt"
      />
    </dl>
  );
}
