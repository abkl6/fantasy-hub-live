# Track future value in dynasty best ball leagues

## Why it's missing (checked)
Your three dynasty best ball leagues ($100 Empire BB Dynasty #24, $100 Empire SF RotoViz TriFlex BB Dynasty #90, $77 SF BB Dynasty #44) are saved with the format "best ball" and the type "dynasty". The app decides whether to show future value from the **format** alone, and only "dynasty" or "keeper" count. So "best ball" switches it off, even though the league type says dynasty.

What does work: the Team values table and the Hub's Dynasty value column check the league type, so they show (#24 has all 12 teams valued). They each have 108 draft picks.

What is missing in those three leagues:
- **Long-term value** (KTC value for everyone on your roster) on the League tab
- **Long-term value** on waiver players
- The dynasty side of trade ideas (future value and picks counted in trades)

## Fix
1. One shared check, "is this a dynasty league", that is true when the league type is dynasty **or** the format is dynasty/keeper. Use it everywhere the app now checks the format alone.
2. Best ball management tools (waiver claims, lineups) stay hidden as before; only the future-value parts turn on.
3. Clear saved results for the three leagues so they rebuild with future value.

## Technical details
- Add `isDynastyLeague(leagueType, format)` to `src/lib/fantasy/format.ts` (or `league-type.ts`).
- Replace `isMultiYear(format)` at `analysis.server.ts:492` and `:1531`, `waivers.server.ts:204`, `proposal.server.ts:184`; keep `isMultiYear` for scoring/format labels.
- Delete `analysis_cache` rows for leagues where `league_type='dynasty' and format='best_ball'`.
- Test: a best ball league with type dynasty counts as dynasty; a redraft best ball does not.
- Check in the browser: #24's League tab shows Long-term value with KTC numbers.
