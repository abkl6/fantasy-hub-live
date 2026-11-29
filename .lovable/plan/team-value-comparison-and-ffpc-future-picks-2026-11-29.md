# Team value comparison and FFPC future picks

## Where future value shows today
- League page: the "Long-term value" section lists KTC values for your own roster only.
- Hub: league standings show a dynasty value and rank for each team in a column at the end of the row.
- Trade tab: each side of a trade shows its dynasty value and rank.
No single screen compares every team's value side by side.

## 1. "Team values" comparison on each dynasty league page
Add a table under "Long-term value", visible in dynasty leagues:
- One row per team, sorted by total value, with your team highlighted.
- Columns: rank, team, player value, pick value, total value, and the gap to first place.
- A thin bar on each row so the differences are easy to compare.
- A position split (QB/RB/WR/TE value) so you can see where each team is strong or thin.
- Tap a team to see its top five assets.
- Values are KTC numbers as listed. Players KTC doesn't list keep their small projection-based value, the same as today.

## 2. Future draft picks for FFPC dynasty leagues
Each sync already tries to read FFPC's draft-pick page, but the 8 FFPC dynasty leagues have no picks saved, while the Sleeper leagues have 180 and 108.
1. First, open that page for one of your FFPC dynasty leagues and find out why nothing was read: the wrong page address, a different table layout, or a page that needs sign-in.
2. Fix the reader so each sync saves every team's picks, traded picks included, with "(via Team X)" labels like Sleeper leagues have.
3. If FFPC doesn't publish a readable pick page, use a fallback: every team owns its own picks for the next three drafts, and you can move traded picks by hand in the Draft picks section. A manual move stays in place through later syncs.
4. Re-sync the 8 FFPC dynasty leagues and clear their saved results, so pick values count toward team totals and trades.

## Technical details
- The new table reads data the league analysis already loads (dynasty values per team plus team_draft_picks values from trade-value.ts); the per-team totals and position split are added to the cached analysis payload.
- FFPC: parsePickPortfolio and the DraftPickPortfolio.aspx fetch in src/lib/fantasy/ffpc.server.ts; the insert into team_draft_picks in ffpc-sync.server.ts. Add a parser test using a saved copy of the real page.
- For the fallback, base picks are built the same way as buildSleeperPickOwnership, and hand-edited rows are marked so a sync doesn't overwrite them.
