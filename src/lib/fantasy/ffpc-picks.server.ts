import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { FfpcFuturePick } from "./ffpc.server";
import { ffpcPickHoldings } from "./ffpc-picks";
import { clearCache } from "./cache.server";

export async function saveFfpcPicks(db: SupabaseClient<Database>, userId: string, leagueId: string, imported: FfpcFuturePick[]) {
  const [{ data: league }, { data: teams }, { data: existing, error }] = await Promise.all([
    db.from("leagues").select("season,league_type,format").eq("id", leagueId).eq("user_id", userId).maybeSingle(),
    db.from("teams").select("id,name,external_id").eq("league_id", leagueId),
    db.from("team_draft_picks").select("*").eq("league_id", leagueId),
  ]);
  if (error) throw new Error("Could not read draft picks.");
  if (!league || !teams?.length || (league.league_type !== "dynasty" && league.format !== "dynasty")) return { saved: 0, inferred: false };
  const rows = ffpcPickHoldings({ season: league.season, teams, imported, existing: existing ?? [] });
  if (rows.length) {
    const { error: saveError } = await db.from("team_draft_picks").upsert(rows.map((p) => ({ ...p, id: p.id ?? crypto.randomUUID(), user_id: userId, league_id: leagueId })));
    if (saveError) throw new Error("Could not save draft picks.");
    await clearCache(db, userId, leagueId);
  }
  return { saved: rows.length, inferred: rows.some((p) => p.source === "inferred") || (existing ?? []).some((p) => p.source === "inferred") };
}