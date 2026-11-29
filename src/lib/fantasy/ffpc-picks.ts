import { normalizeName } from "./names";
import type { FfpcFuturePick } from "./ffpc.server";

export interface PickHolding {
  id?: string;
  team_id: string;
  original_team_id: string | null;
  season: number;
  round: number;
  slot: string;
  count: number;
  source: string;
}

/** A pick is identified by its original team, not its current owner. */
export const holdingKey = (p: PickHolding) => `${p.season}|${p.round}|${p.original_team_id ?? p.team_id}`;

export function ffpcPickHoldings(opts: {
  season: number;
  rounds?: number;
  teams: { id: string; name: string; external_id: string | null }[];
  imported: FfpcFuturePick[];
  existing: PickHolding[];
}): PickHolding[] {
  const existing = new Map(opts.existing.map((p) => [holdingKey(p), p]));
  const byExternal = new Map(opts.teams.map((t) => [t.external_id, t.id]));
  const byName = new Map(opts.teams.map((t) => [normalizeName(t.name), t.id]));
  const detected: PickHolding[] = [];
  for (const p of opts.imported) {
    const owner = p.ownedByExternalId ? byExternal.get(p.ownedByExternalId) : undefined;
    const original = p.originalTeamName ? byName.get(normalizeName(p.originalTeamName)) : undefined;
    if (!owner || !original) continue;
    detected.push({ team_id: owner, original_team_id: original, season: p.season, round: p.round, slot: "mid", count: 1, source: "detected" });
  }
  // Never invent missing picks around a partial portfolio. Defaults are only
  // used when no portfolio or previous inventory is available at all.
  const candidates = detected.length ? detected : opts.existing.length ? [] : opts.teams.flatMap((t) =>
    [1, 2, 3].flatMap((offset) => Array.from({ length: opts.rounds ?? 3 }, (_, i): PickHolding => ({
      team_id: t.id, original_team_id: t.id, season: opts.season + offset,
      round: i + 1, slot: "mid", count: 1, source: "inferred",
    }))),
  );
  const result = new Map<string, PickHolding>();
  for (const p of candidates) {
    const old = existing.get(holdingKey(p));
    if (old?.source === "user") continue;
    result.set(holdingKey(p), { ...p, ...(old?.id ? { id: old.id } : {}), slot: old?.slot ?? p.slot });
  }
  return [...result.values()];
}