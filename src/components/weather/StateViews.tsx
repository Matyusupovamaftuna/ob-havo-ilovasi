import { CloudOff, RefreshCw, WifiOff } from "lucide-react";
import { cn } from "@/lib/utils";

const retryButton =
  "inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground outline-hidden transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60";

export function WeatherSkeleton() {
  const block = "glass animate-pulse rounded-3xl";
  return (
    <div role="status" aria-label="Ob-havo maʼlumotlari yuklanmoqda" className="space-y-5">
      <div className={cn(block, "h-80")} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="glass h-24 animate-pulse rounded-2xl" />
        ))}
      </div>
      <div className={cn(block, "h-48")} />
      <div className={cn(block, "h-80")} />
    </div>
  );
}

export function WeatherError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="glass flex flex-col items-center rounded-3xl px-6 py-14 text-center"
    >
      <span className="flex size-16 items-center justify-center rounded-full bg-primary/15 text-primary">
        <CloudOff aria-hidden className="size-8" />
      </span>
      <h2 className="mt-5 font-display text-2xl font-medium tracking-tight">
        Ob-havo maʼlumotini olib boʻlmadi
      </h2>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">{message}</p>
      <button type="button" onClick={onRetry} className={cn(retryButton, "mt-6")}>
        <RefreshCw aria-hidden className="size-4" />
        Qayta urinish
      </button>
    </div>
  );
}

/** Shown above saved data when the latest request failed. */
export function StaleBanner({
  message,
  retrying,
  onRetry,
}: {
  message: string;
  retrying: boolean;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="glass grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl px-4 py-3"
    >
      <div className="flex min-w-0 items-start gap-3">
        <WifiOff aria-hidden className="mt-0.5 size-5 shrink-0 text-destructive" />
        <p className="min-w-0 text-sm">
          <span className="font-semibold">Oxirgi saqlangan maʼlumot koʻrsatilmoqda.</span>{" "}
          <span className="text-muted-foreground">{message}</span>
        </p>
      </div>
      <button type="button" onClick={onRetry} disabled={retrying} className={retryButton}>
        <RefreshCw aria-hidden className={cn("size-4", retrying && "animate-spin")} />
        Qayta urinish
      </button>
    </div>
  );
}
