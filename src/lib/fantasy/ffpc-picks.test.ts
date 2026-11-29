import { describe, expect, it } from "vitest";
import { ffpcPickHoldings, type PickHolding } from "./ffpc-picks";
import { parsePickPortfolio } from "./ffpc.server";

const teams = [{ id: "a", name: "Team A", external_id: "1" }, { id: "b", name: "Team B", external_id: "2" }];
const defaults = () => ffpcPickHoldings({ season: 2026, teams, existing: [], imported: [] });
describe("FFPC future picks", () => {
  it("gives each team three rounds for exactly the next three drafts", () => {
    const rows = defaults();
    expect(rows).toHaveLength(18);
    expect([...new Set(rows.map((p) => p.season))]).toEqual([2027, 2028, 2029]);
    expect(rows.every((p) => p.source === "inferred" && p.team_id === p.original_team_id)).toBe(true);
    expect(rows.filter((p) => p.team_id === "a" && p.season === 2027).map((p) => p.round)).toEqual([1, 2, 3]);
  });
  it("does not recreate default picks on another refresh", () => {
    expect(ffpcPickHoldings({ season: 2026, teams, existing: defaults(), imported: [] })).toEqual([]);
  });
  it("moves a traded pick once and preserves its expected slot", () => {
    const existing: PickHolding = { id: "pick-1", team_id: "a", original_team_id: "a", season: 2027, round: 1, count: 1, slot: "early", source: "inferred" };
    const rows = ffpcPickHoldings({ season: 2026, teams, existing: [existing], imported: [{ season: 2027, round: 1, originalTeamName: "TEAM A", ownedByExternalId: "2" }] });
    expect(rows).toEqual([{ ...existing, team_id: "b", source: "detected" }]);
  });
  it("preserves a manual ownership change against the platform", () => {
    const existing: PickHolding = { team_id: "b", original_team_id: "a", season: 2027, round: 1, count: 1, slot: "mid", source: "user" };
    expect(ffpcPickHoldings({ season: 2026, teams, existing: [existing], imported: [{ season: 2027, round: 1, originalTeamName: "Team A", ownedByExternalId: "1" }] })).toEqual([]);
  });
  it("does not restore a manually removed pick", () => {
    const existing: PickHolding = { team_id: "a", original_team_id: "a", season: 2027, round: 1, count: 0, slot: "mid", source: "user" };
    expect(ffpcPickHoldings({ season: 2026, teams, existing: [existing], imported: [{ season: 2027, round: 1, originalTeamName: "Team A", ownedByExternalId: "1" }] })).toEqual([]);
  });
  it("reads original-team and owner links from a portfolio", () => {
    expect(parsePickPortfolio('<table><tr><th>Year</th><th>Round</th><th>Original Team</th><th>Owner</th></tr><tr><td>2027</td><td>1</td><td>Team A</td><td><a href="Roster.aspx?viewingTeam=2">Team B</a></td></tr></table>')).toEqual([{ season: 2027, round: 1, originalTeamName: "Team A", ownedByExternalId: "2" }]);
  });
  it("does not treat the actual FFPC error page as a portfolio", () => {
    // FFPC's live portfolio answered HTTP 500 with this table, not pick rows.
    expect(parsePickPortfolio('<title>Object reference not set to an instance of an object.</title><table><tr><td>Server Error in Application.</td></tr></table>')).toEqual([]);
  });
});