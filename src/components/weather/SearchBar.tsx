import { useEffect, useId, useRef, useState } from "react";
import { Loader2, MapPin, Search, X } from "lucide-react";
import { isAbortError, searchCities } from "@/lib/weather/api";
import type { City } from "@/lib/weather/types";
import { cn } from "@/lib/utils";

type SearchStatus = "idle" | "loading" | "done" | "error";

const MIN_QUERY_LENGTH = 2;
const DEBOUNCE_MS = 300;

export function cityCaption(city: City): string {
  return [city.admin1, city.country].filter(Boolean).join(", ");
}

export function SearchBar({ onSelect }: { onSelect: (city: City) => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<City[]>([]);
  const [status, setStatus] = useState<SearchStatus>("idle");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const trimmed = query.trim();

  // Debounced lookup; typing again cancels the request that is still on its way.
  useEffect(() => {
    if (trimmed.length < MIN_QUERY_LENGTH) {
      setResults([]);
      setStatus("idle");
      return;
    }
    const controller = new AbortController();
    setStatus("loading");
    const timer = window.setTimeout(async () => {
      try {
        const cities = await searchCities(trimmed, controller.signal);
        setResults(cities);
        setActiveIndex(0);
        setStatus("done");
      } catch (error) {
        if (isAbortError(error)) return;
        setResults([]);
        setStatus("error");
      }
    }, DEBOUNCE_MS);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed, attempt]);

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, []);

  const choose = (city: City) => {
    onSelect(city);
    setQuery("");
    setOpen(false);
    inputRef.current?.blur();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (results.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => (index + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + results.length) % results.length);
    } else if (event.key === "Enter") {
      const city = results[activeIndex];
      if (city) {
        event.preventDefault();
        choose(city);
      }
    }
  };

  const showPanel = open && trimmed.length >= MIN_QUERY_LENGTH;

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="glass flex h-12 items-center gap-3 rounded-2xl px-4 transition-shadow focus-within:ring-2 focus-within:ring-ring">
        {status === "loading" ? (
          <Loader2 aria-hidden className="size-5 shrink-0 animate-spin text-primary" />
        ) : (
          <Search aria-hidden className="size-5 shrink-0 text-muted-foreground" />
        )}
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label="Shahar qidirish"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
          spellCheck={false}
          placeholder="Shahar nomini kiriting…"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className="h-full min-w-0 flex-1 bg-transparent text-base text-foreground outline-hidden placeholder:text-muted-foreground"
        />
        {query ? (
          <button
            type="button"
            aria-label="Qidiruvni tozalash"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            className="rounded-full p-1 text-muted-foreground outline-hidden transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X aria-hidden className="size-4" />
          </button>
        ) : null}
      </div>

      {showPanel ? (
        <div
          id={listId}
          className="glass-strong animate-in fade-in slide-in-from-top-1 absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-2xl p-1.5 duration-150"
        >
          {status === "loading" && results.length === 0 ? (
            <p className="flex items-center gap-2 px-3 py-3 text-sm text-muted-foreground">
              <Loader2 aria-hidden className="size-4 animate-spin" /> Qidirilmoqda…
            </p>
          ) : null}

          {status === "error" ? (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 px-3 py-3"
            >
              <p className="text-sm text-foreground">
                Qidiruvda xatolik yuz berdi. Internet aloqasini tekshiring.
              </p>
              <button
                type="button"
                onClick={() => setAttempt((value) => value + 1)}
                className="rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground outline-hidden transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring"
              >
                Qayta urinish
              </button>
            </div>
          ) : null}

          {status === "done" && results.length === 0 ? (
            <p role="status" className="px-3 py-3 text-sm text-muted-foreground">
              “{trimmed}” boʻyicha shahar topilmadi. Nomini tekshirib, qayta urinib koʻring.
            </p>
          ) : null}

          {results.length > 0 ? (
            <ul role="listbox" aria-label="Shaharlar" className="max-h-80 overflow-y-auto">
              {results.map((city, index) => (
                <li key={city.id} role="option" aria-selected={index === activeIndex}>
                  <button
                    type="button"
                    onClick={() => choose(city)}
                    onMouseEnter={() => setActiveIndex(index)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left outline-hidden transition-colors",
                      index === activeIndex ? "bg-accent" : "hover:bg-accent",
                    )}
                  >
                    <MapPin aria-hidden className="size-4 shrink-0 text-primary" />
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{city.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {cityCaption(city) || "Mamlakat koʻrsatilmagan"}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
