import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { FfpcFuturePick } from "./ffpc.server";
import { ffpcPickSync } from "./ffpc-picks";
import { clearCache } from "./cache.server";

export async function saveFfpcPicks(db: SupabaseClient<Database>, userId: string, leagueId: string, imported: FfpcFuturePick[]) {
  const [{ data: league }, { data: teams }, { data: existing, error }] = await Promise.all([
    db.from("leagues").select("season,league_type,format").eq("id", leagueId).eq("user_id", userId).maybeSingle(),
    db.from("teams").select("id,name,external_id").eq("league_id", leagueId),
    db.from("team_draft_picks").select("*").eq("league_id", leagueId),
  ]);
  if (error) throw new Error("Could not read draft picks.");
  if (!league || !teams?.length || (league.league_type !== "dynasty" && league.format !== "dynasty")) return { saved: 0, inferred: false };
  const { rows, remove, unmatched, status } = ffpcPickSync({ season: league.season, teams, imported, existing: existing ?? [] });
  if (remove.length) {
    const { error: delError } = await db.from("team_draft_picks").delete().in("id", remove);
    if (delError) throw new Error("Could not replace default picks.");
  }
  await db.from("leagues").update({ ffpc_picks_checked_at: new Date().toISOString(), ffpc_picks_status: status, ffpc_picks_unmatched: unmatched }).eq("id", leagueId);
  if (remove.length && !rows.length) await clearCache(db, userId, leagueId);
  if (rows.length) {
    const { error: saveError } = await db.from("team_draft_picks").upsert(rows.map((p) => ({ ...p, id: p.id ?? crypto.randomUUID(), user_id: userId, league_id: leagueId })));
    if (saveError) throw new Error("Could not save draft picks.");
    await clearCache(db, userId, leagueId);
  }
  const removed = new Set(remove);
  return { saved: rows.length, status, unmatched, inferred: rows.some((p) => p.source === "inferred") || (existing ?? []).some((p) => p.source === "inferred" && !removed.has(p.id)) };
}