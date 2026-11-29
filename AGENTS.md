<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Performance rules

- Read the full players table through `loadAllPlayers` (src/lib/fantasy/shared-data.server.ts), never a fresh paged download — it is shared reference data and one short-lived copy serves every caller.
- League cache keys come from the `league_inputs_digest` database function (content of settings, rosters, standings, results), never from sync timestamps — a sync that brings nothing new must keep stored results valid.
- Screens read stored results through `cachedOrStale`: unchanged inputs past expiry are shown at once and rebuilt in the background; only changed inputs build while the member waits.
- Queue background work only through the `enqueue_compute_jobs` function — members cannot insert into compute_jobs, and it skips jobs already waiting.
- Cross-league builders (This Week, waivers hub, strip, lineup check, hub, Game Day) take an explicit `userId` and filter leagues by it — the worker's client and admins can read every member's leagues.
- Slow external refreshes (Sleeper sync) never block a page load; the page asks for them separately after it renders.

## Dynasty values
- Dynasty player and pick values are KTC values as listed; `fallbackValue` (projection-based) and the nearest-season pick decay apply only when KTC has no entry. No app-built age curves or trajectories — the user chose market values over model forecasts.
- Team comparisons reuse leagueDynastyValues totals, position splits and top assets in the analysis payload so every comparison uses the same market calculations.
- FFPC pick ownership reconciles by season, round and original team; inferred defaults are labelled and user changes (including zero-count removals) survive syncs to prevent invented or reverted trades.
- FFPC default (inferred) picks are removed only when a complete FFPC portfolio lists every team as an original owner — partial answers must never shrink a league's pick inventory.
