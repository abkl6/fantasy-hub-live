/**
 * Future draft pick ownership for a Sleeper league: every roster starts with
 * its own picks, then Sleeper's traded-picks list moves them to new owners.
 */

export interface SleeperTradedPick {
  season: string | number;
  round: number;
  /** Roster whose pick it originally was. */
  roster_id: number;
  owner_id: number;
}

export interface PickOwnership {
  season: number;
  round: number;
  originalRosterId: number;
  ownerRosterId: number;
}

export function buildSleeperPickOwnership(opts: {
  rosterIds: number[];
  firstSeason: number;
  seasons?: number;
  rounds: number;
  traded: SleeperTradedPick[];
}): PickOwnership[] {
  const seasons = opts.seasons ?? 3;
  const owner = new Map<string, number>();
  const key = (s: number, r: number, o: number) => `${s}|${r}|${o}`;
  for (let s = opts.firstSeason; s < opts.firstSeason + seasons; s++) {
    for (let r = 1; r <= opts.rounds; r++) {
      for (const id of opts.rosterIds) owner.set(key(s, r, id), id);
    }
  }
  for (const t of opts.traded) {
    const k = key(Number(t.season), t.round, t.roster_id);
    if (owner.has(k)) owner.set(k, t.owner_id);
  }
  return [...owner.entries()].map(([k, ownerRosterId]) => {
    const [s, r, o] = k.split("|").map(Number) as [number, number, number];
    return { season: s, round: r, originalRosterId: o, ownerRosterId };
  });
}
