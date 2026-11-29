import { describe, expect, it } from "vitest";
import { buildSleeperPickOwnership } from "./sleeper-picks";

describe("buildSleeperPickOwnership", () => {
  it("moves a traded pick to its new owner and leaves the rest with their original team", () => {
    const picks = buildSleeperPickOwnership({
      rosterIds: [1, 2],
      firstSeason: 2027,
      rounds: 2,
      traded: [{ season: "2027", round: 1, roster_id: 1, owner_id: 2 }],
    });
    expect(picks).toHaveLength(12);
    const traded = picks.find((p) => p.season === 2027 && p.round === 1 && p.originalRosterId === 1);
    expect(traded?.ownerRosterId).toBe(2);
    expect(picks.filter((p) => p.ownerRosterId === 2)).toHaveLength(7);
  });

  it("ignores trades for seasons outside the window", () => {
    const picks = buildSleeperPickOwnership({
      rosterIds: [1, 2],
      firstSeason: 2027,
      rounds: 1,
      traded: [{ season: "2031", round: 1, roster_id: 1, owner_id: 2 }],
    });
    expect(picks.every((p) => p.ownerRosterId === p.originalRosterId)).toBe(true);
  });
});
