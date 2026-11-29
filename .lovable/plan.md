# Auto-import FFPC traded picks once the pick page works

## What already exists (checked)
- Every scheduled FFPC refresh and the "Refresh FFPC picks" button already try FFPC's pick page and fall back to defaults when it fails.
- When the page does return picks, they are saved as "detected"; your own edits are never overwritten.

## Gaps that would stop it working well
1. **Old defaults never go away.** Once real picks arrive, the 108 default picks per league stay alongside them, so traded picks would be double-counted and the "default ownership" note would never disappear.
2. **The reader only recognises an owner from a team link.** If FFPC lists the owner as plain text, every row is dropped and nothing imports.
3. **The page layout is a guess.** It has never returned a real page, so the reader has not been checked against FFPC's real format.
4. **No visibility.** You can't tell when FFPC last answered or whether the import worked.

## Changes
1. **Swap defaults for real picks.** When FFPC returns a full pick list for a league, replace that league's default picks with it. Picks you added, moved or removed yourself stay as you left them. A partial or empty answer changes nothing.
2. **Match owners by name too.** Use the team link when there is one, otherwise the team name (with the app's usual name matching). Report picks that match no team instead of silently dropping them.
3. **Check daily until it works.** The scheduled FFPC refresh already asks; also store, per league, when the pick page last answered and whether it succeeded.
4. **Show the state in Draft picks.** "Imported from FFPC · updated <date>" when real, keep today's "Default ownership" note otherwise, plus a count of unmatched picks.
5. **Confirm the format on first success.** When the page first loads for real, save one copy for review and check the reader against it; adjust if columns differ.

## Technical details
- `ffpcPickHoldings`: when `detected` covers every team (or ≥ teams×rounds rows), return a delete list of `source = 'inferred'` rows not in `detected`; `saveFfpcPicks` deletes them before upserting. User rows (incl. zero-count) untouched.
- `parsePickPortfolio`: add `ownerName` from owner cell text; resolve owner via external id then `normalizeName`. Return `{ holdings, unmatched }`.
- Migration: `leagues.ffpc_picks_checked_at timestamptz`, `ffpc_picks_status text` ('ok' | 'unavailable' | 'partial'); `league_inputs_digest` unchanged (pick rows already included).
- `picks.functions.ts` returns status/checked-at; `DraftPicksPanel` renders the label.
- Tests in `ffpc-picks.test.ts`: full portfolio removes defaults and keeps user rows; partial portfolio removes nothing; owner by name only; unmatched counted.
- AGENTS.md: defaults are replaced only by a complete FFPC portfolio.
