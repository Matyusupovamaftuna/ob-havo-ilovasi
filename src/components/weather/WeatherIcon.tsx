import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudRainWind,
  CloudSnow,
  CloudSun,
  HelpCircle,
  Moon,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { describeWeather, type WeatherKind } from "@/lib/weather/codes";
import { cn } from "@/lib/utils";

function iconFor(kind: WeatherKind, isDay: boolean): LucideIcon {
  switch (kind) {
    case "clear":
      return isDay ? Sun : Moon;
    case "mostly-clear":
    case "partly-cloudy":
      return isDay ? CloudSun : CloudMoon;
    case "cloudy":
      return Cloud;
    case "fog":
      return CloudFog;
    case "drizzle":
      return CloudDrizzle;
    case "rain":
      return CloudRain;
    case "showers":
      return CloudRainWind;
    case "snow":
      return CloudSnow;
    case "thunder":
      return CloudLightning;
    default:
      return HelpCircle;
  }
}

function toneFor(kind: WeatherKind, isDay: boolean): string {
  if (kind === "clear" || kind === "mostly-clear" || kind === "partly-cloudy") {
    return isDay ? "text-sun" : "text-primary";
  }
  if (kind === "drizzle" || kind === "rain" || kind === "showers" || kind === "thunder") {
    return "text-rain";
  }
  return "text-muted-foreground";
}

interface WeatherIconProps {
  code: number;
  isDay?: boolean;
  /** Keep the surrounding text color instead of the condition's own tone. */
  plain?: boolean;
  className?: string;
}

export function WeatherIcon({ code, isDay = true, plain = false, className }: WeatherIconProps) {
  const { kind } = describeWeather(code);
  const Icon = iconFor(kind, isDay);
  return (
    <Icon
      aria-hidden
      strokeWidth={1.6}
      className={cn("shrink-0", !plain && toneFor(kind, isDay), className)}
    />
  );
}
