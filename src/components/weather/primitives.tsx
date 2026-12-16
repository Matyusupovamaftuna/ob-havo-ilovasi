import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

const focusRing =
  "outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0";

export function GlassCard({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLElement> & { children: ReactNode }) {
  return (
    <section className={cn("glass rounded-3xl p-5 sm:p-6", className)} {...props}>
      {children}
    </section>
  );
}

export function SectionTitle({ children, hint }: { children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-3">
      <h2 className="font-display text-lg font-medium tracking-tight">{children}</h2>
      {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
    </div>
  );
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  surface?: "glass" | "hero";
}

/** Square icon-only button; `label` is its accessible name and tooltip. */
export function IconButton({
  label,
  surface = "glass",
  className,
  children,
  ...props
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-2xl transition-all duration-200 active:scale-95 disabled:pointer-events-none disabled:opacity-60",
        surface === "glass"
          ? "glass text-foreground hover:bg-accent"
          : "bg-hero-foreground/15 text-hero-foreground hover:bg-hero-foreground/25",
        focusRing,
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="glass inline-flex h-11 rounded-2xl p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            "min-w-10 rounded-xl px-3 text-sm font-semibold transition-colors",
            option.value === value
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
            focusRing,
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
