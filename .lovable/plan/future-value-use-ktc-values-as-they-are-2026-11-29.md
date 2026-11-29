# Future value: use KTC values as they are

Player and pick values come straight from KTC. The app's own age-curve layer on top of them is removed. Players KTC doesn't list keep today's small value based on their projections.

## What you'll see
- Team value totals and ranks, trade fairness and Buy/Sell keep working, using KTC's numbers.
- Removed: the Rising / Peak / Declining / Cliff labels, the value expected next year with its range, the "sell window" hints, age-based nudges in Trade Finder, the one-line note on how old a dynasty roster is, the trajectory pages and uploads in Admin, and its hit-rate report.
- Players KTC doesn't list still get a small value based on their projections. Unlisted future picks still take the nearest listed year's value, reduced 12% for each year further out.

## Steps
1. Take the trajectory label, the forecast and the sell-window inputs out of the analysis and Trade Finder results, and remove the age-curve load from both.
2. Remove the trajectory label from the league page, Manager hub, Projections and Trade Finder. Buy/Sell rows show the KTC value and both ranks instead.
3. Remove curve refits, uploads and the hit-rate report from Admin, and from the scheduled trade-value job. That job still refreshes KTC values.
4. Delete the age-curve, trajectory-log and situation code and their tests. Run the full test suite and check the dynasty league pages in the browser.

## Technical details
- Remove: `age-curve.ts`, `age-curve.server.ts`, `age-curve.test.ts`, `trajectory-log.server.ts`, `situation.server.ts`, `TrajectoryChip.tsx`; references in `analysis.server.ts`, `trade-finder.server.ts`, `trade-finder-types.ts`, `ktc.server.ts` (`snapshotTradeValues` call), `api/public/cron/trade-values.ts`, `admin.functions.ts`, `projections.functions.ts`, and the route files listed above.
- Keep `trade-value.ts` unchanged (`market()` → `fallbackValue()`, pick decay), along with `dynasty-value.ts`.
- Database tables (`age_curves`, `trade_value_history`, trajectory log) stay in place but go unused. A comment marks each one as retired, and nothing is dropped.
- Cached analysis results are cleared, so pages don't show the old fields.
- AGENTS.md rule: dynasty values are KTC values as listed, with the projection fallback only when KTC doesn't list the player or pick.
