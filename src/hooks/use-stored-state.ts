import { useCallback, useEffect, useState } from "react";
import { readJson, writeJson } from "@/lib/weather/storage";

/**
 * State mirrored to localStorage. It starts at `fallback` so the server and first client
 * render match, then loads the saved value; `ready` turns true once that has happened.
 */
export function useStoredState<T>(
  key: string,
  fallback: T,
  parse: (raw: unknown) => T | undefined,
) {
  const [value, setValue] = useState<T>(fallback);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = readJson(key);
    const parsed = stored == null ? undefined : parse(stored);
    if (parsed !== undefined) setValue(parsed);
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once per key
  }, [key]);

  const update = useCallback(
    (next: T | ((previous: T) => T)) => {
      setValue((previous) => {
        const resolved = typeof next === "function" ? (next as (previous: T) => T)(previous) : next;
        writeJson(key, resolved);
        return resolved;
      });
    },
    [key],
  );

  return [value, update, ready] as const;
}
