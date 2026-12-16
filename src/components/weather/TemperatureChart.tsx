import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { convertTemperature, dayLabel, timeOfIso, unitSymbol } from "@/lib/weather/format";
import type { DailyPoint, HourlyPoint, TemperatureUnit } from "@/lib/weather/types";
import { GlassCard, SegmentedControl } from "./primitives";

type Range = "hourly" | "weekly";

interface TooltipEntry {
  name?: string | number;
  value?: string | number | Array<string | number>;
  color?: string;
}

function ChartTooltip({
  active,
  payload,
  label,
  unit,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
  unit: TemperatureUnit;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-strong rounded-xl px-3 py-2 text-sm">
      <p className="mb-1 font-semibold">{label}</p>
      {payload.map((entry) => (
        <p key={String(entry.name)} className="flex items-center gap-2 text-muted-foreground">
          <span
            aria-hidden
            className="size-2 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          {entry.name}:
          <span className="font-semibold text-foreground">
            {String(entry.value)}
            {unitSymbol(unit)}
          </span>
        </p>
      ))}
    </div>
  );
}

const axisTick = { fill: "var(--muted-foreground)", fontSize: 12 };
const padDomain: [(min: number) => number, (max: number) => number] = [
  (min) => Math.floor(min - 2),
  (max) => Math.ceil(max + 2),
];

export function TemperatureChart({
  hours,
  days,
  today,
  unit,
}: {
  hours: HourlyPoint[];
  days: DailyPoint[];
  today: string;
  unit: TemperatureUnit;
}) {
  const [range, setRange] = useState<Range>("hourly");

  const hourlyData = hours.map((hour) => ({
    label: timeOfIso(hour.time),
    temp: convertTemperature(hour.temperature, unit),
  }));
  const weeklyData = days.map((day) => ({
    label: dayLabel(day.date, today),
    max: convertTemperature(day.tempMax, unit),
    min: convertTemperature(day.tempMin, unit),
  }));

  return (
    <GlassCard aria-label="Harorat grafigi">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-medium tracking-tight">
          Harorat grafigi{" "}
          <span className="text-sm font-normal text-muted-foreground">({unitSymbol(unit)})</span>
        </h2>
        <SegmentedControl
          label="Grafik oraligʻi"
          value={range}
          onChange={setRange}
          options={[
            { value: "hourly", label: "24 soat" },
            { value: "weekly", label: "7 kun" },
          ]}
        />
      </div>

      <div className="h-64 w-full" data-testid={`chart-${range}`}>
        <ResponsiveContainer width="100%" height="100%">
          {range === "hourly" ? (
            <AreaChart data={hourlyData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id="wd-temp-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={axisTick}
                tickLine={false}
                axisLine={false}
                interval={2}
              />
              <YAxis
                tick={axisTick}
                tickLine={false}
                axisLine={false}
                unit="°"
                domain={padDomain}
                allowDecimals={false}
              />
              <Tooltip
                content={<ChartTooltip unit={unit} />}
                cursor={{ stroke: "var(--ring)", strokeDasharray: "4 4" }}
              />
              <Area
                type="monotone"
                dataKey="temp"
                name="Harorat"
                stroke="var(--chart-1)"
                strokeWidth={2.5}
                fill="url(#wd-temp-fill)"
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          ) : (
            <LineChart data={weeklyData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={false} />
              <YAxis
                tick={axisTick}
                tickLine={false}
                axisLine={false}
                unit="°"
                domain={padDomain}
                allowDecimals={false}
              />
              <Tooltip
                content={<ChartTooltip unit={unit} />}
                cursor={{ stroke: "var(--ring)", strokeDasharray: "4 4" }}
              />
              <Line
                type="monotone"
                dataKey="max"
                name="Eng yuqori"
                stroke="var(--chart-3)"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="min"
                name="Eng past"
                stroke="var(--chart-1)"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}
