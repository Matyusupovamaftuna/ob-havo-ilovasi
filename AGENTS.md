<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Weather is fetched in the browser from Open-Meteo through `src/lib/weather/cache.ts` (`loadWeather`), never directly from components: the localStorage cache, keyed by coordinates, must be checked before every request.
- API values are stored and cached in °C and m/s; convert only at display time with `src/lib/weather/format.ts`, so switching units never refetches.
- City times come from the API's `utc_offset_seconds` and its local ISO strings; do not build `Date` objects from them in the visitor's timezone.
- Saved state (city, unit, favorites, recents) goes through `useStoredState`, which loads after hydration: reading localStorage during render causes hydration mismatches.
- UI copy is Uzbek (Latin); weather-code labels live in `src/lib/weather/codes.ts`.
- When the API fails, show the saved response labelled as saved, or the error screen; never placeholder weather values.
