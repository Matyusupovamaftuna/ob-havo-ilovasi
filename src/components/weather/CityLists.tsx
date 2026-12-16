import type { ReactNode } from "react";
import { History, MapPin, Star, Trash2, X } from "lucide-react";
import type { City } from "@/lib/weather/types";
import { cn } from "@/lib/utils";
import { GlassCard } from "./primitives";
import { cityCaption } from "./SearchBar";

interface CityListProps {
  title: string;
  icon: ReactNode;
  emptyText: string;
  cities: City[];
  activeId: string | undefined;
  onSelect: (city: City) => void;
  onRemove: (city: City) => void;
  removeLabel: string;
  onClear?: () => void;
}

function CityList({
  title,
  icon,
  emptyText,
  cities,
  activeId,
  onSelect,
  onRemove,
  removeLabel,
  onClear,
}: CityListProps) {
  return (
    <GlassCard aria-label={title}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-display text-lg font-medium tracking-tight">
          <span className="text-primary">{icon}</span>
          {title}
        </h2>
        {onClear && cities.length > 0 ? (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-muted-foreground outline-hidden transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Trash2 aria-hidden className="size-3.5" />
            Tozalash
          </button>
        ) : null}
      </div>
      {cities.length === 0 ? (
        <p className="text-sm text-muted-foreground">{emptyText}</p>
      ) : (
        <ul className="space-y-1.5">
          {cities.map((city) => (
            <li
              key={city.id}
              className={cn(
                "grid grid-cols-[minmax(0,1fr)_auto] items-center rounded-2xl transition-colors",
                city.id === activeId ? "bg-primary/15" : "bg-card/40 hover:bg-accent",
              )}
            >
              <button
                type="button"
                onClick={() => onSelect(city)}
                aria-current={city.id === activeId ? "true" : undefined}
                className="flex min-w-0 items-center gap-3 rounded-2xl px-3 py-2.5 text-left outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              >
                <MapPin aria-hidden className="size-4 shrink-0 text-primary" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{city.name}</span>
                  {cityCaption(city) ? (
                    <span className="block truncate text-xs text-muted-foreground">
                      {cityCaption(city)}
                    </span>
                  ) : null}
                </span>
              </button>
              <button
                type="button"
                aria-label={`${city.name}: ${removeLabel}`}
                title={removeLabel}
                onClick={() => onRemove(city)}
                className="mr-1.5 rounded-full p-2 text-muted-foreground outline-hidden transition-colors hover:text-destructive focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X aria-hidden className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </GlassCard>
  );
}

interface CityListsProps {
  favorites: City[];
  recents: City[];
  activeId: string | undefined;
  onSelect: (city: City) => void;
  onRemoveFavorite: (city: City) => void;
  onRemoveRecent: (city: City) => void;
  onClearRecents: () => void;
}

export function CityLists({
  favorites,
  recents,
  activeId,
  onSelect,
  onRemoveFavorite,
  onRemoveRecent,
  onClearRecents,
}: CityListsProps) {
  return (
    <>
      <CityList
        title="Sevimli shaharlar"
        icon={<Star aria-hidden className="size-5" />}
        emptyText="Hali sevimli shahar yoʻq. Shaharni saqlash uchun yulduzchani bosing."
        cities={favorites}
        activeId={activeId}
        onSelect={onSelect}
        onRemove={onRemoveFavorite}
        removeLabel="sevimlilardan olib tashlash"
      />
      <CityList
        title="Soʻnggi qidiruvlar"
        icon={<History aria-hidden className="size-5" />}
        emptyText="Qidirilgan shaharlar shu yerda koʻrinadi."
        cities={recents}
        activeId={activeId}
        onSelect={onSelect}
        onRemove={onRemoveRecent}
        removeLabel="roʻyxatdan olib tashlash"
        onClear={onClearRecents}
      />
    </>
  );
}
