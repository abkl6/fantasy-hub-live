import { Fragment, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { TeamDynastyValue } from "@/lib/fantasy/dynasty-value";

export function TeamValuesTable({ rows, pending, inferred = false }: { rows: TeamDynastyValue[]; pending: boolean; inferred?: boolean }) {
  const [open, setOpen] = useState<string | null>(null);
  const leader = rows[0]?.total ?? 0;
  return (
    <section className="my-8 min-w-0 max-w-full overflow-hidden border-y border-border py-6">
      <h2 className="text-xl font-semibold">Team values</h2>
      <p className="mb-4 mt-1 text-sm text-muted-foreground">KTC market values · players + future draft picks</p>
      {inferred && <p className="mb-4 text-sm text-muted-foreground">Pick totals include default ownership, not verified FFPC trades.</p>}
      {pending ? <p className="text-sm text-muted-foreground">Loading market values…</p> : (
        <div className="w-full max-w-full overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border text-left text-xs text-muted-foreground">
              <tr><th className="py-3 pr-2">#</th><th className="min-w-32 pr-2">Team</th>{["Players", "Picks", "Total", "Gap to first"].map((label, i) => <th key={label} className={`whitespace-nowrap px-2 text-right ${i === 2 ? "" : "hidden sm:table-cell"}`}>{label}</th>)}<th><span className="sr-only">Assets</span></th></tr>
            </thead>
            <tbody>
              {rows.map((row) => <Fragment key={row.teamId}>
                <tr className={`border-b border-border ${row.isMine ? "bg-primary/5" : ""}`}>
                  <td className="py-4 pr-3 tabular-nums">{row.rank}</td>
                  <td className="pr-4"><Button variant="ghost" className="h-auto max-w-72 justify-start whitespace-normal p-0 text-left" onClick={() => setOpen(open === row.teamId ? null : row.teamId)} aria-expanded={open === row.teamId}>{row.teamName}</Button>{row.isMine && <Badge variant="secondary" className="ml-2">You</Badge>}<Progress className="mt-2 h-1" value={leader > 0 ? row.total / leader * 100 : 0} aria-label={`${row.teamName} value relative to first place`} /></td>
                  {[row.playerValue, row.pickValue, row.total, row.gapToFirst].map((value, i) => <td key={i} className={`whitespace-nowrap px-2 text-right tabular-nums ${i === 2 ? "font-bold" : "hidden text-muted-foreground sm:table-cell"}`}>{value.toLocaleString()}</td>)}
                  <td><Button variant="ghost" size="icon" aria-label={`Assets for ${row.teamName}`} onClick={() => setOpen(open === row.teamId ? null : row.teamId)}>{open === row.teamId ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}</Button></td>
                </tr>
                {open === row.teamId && <tr className="border-b border-border"><td colSpan={7} className="py-4">
                  <dl className="mb-4 flex flex-wrap gap-5 sm:hidden">{[["Players", row.playerValue], ["Picks", row.pickValue], ["Gap to first", row.gapToFirst]].map(([label, value]) => <div key={label}><dt className="text-xs text-muted-foreground">{label}</dt><dd className="font-semibold tabular-nums">{value?.toLocaleString()}</dd></div>)}</dl>
                  <dl className="mb-4 flex flex-wrap gap-6">{["QB", "RB", "WR", "TE"].map((pos) => <div key={pos}><dt className="text-xs text-muted-foreground">{pos}</dt><dd className="font-semibold tabular-nums">{(row.positionValues[pos] ?? 0).toLocaleString()}</dd></div>)}</dl>
                  <h3 className="mb-2 font-semibold">Top assets</h3><ul className="grid gap-2 sm:grid-cols-2">{row.top.map((asset, i) => <li key={`${asset.label}-${i}`} className="flex justify-between gap-3 text-muted-foreground"><span>{asset.label}</span><span className="tabular-nums text-foreground">{asset.value.toLocaleString()}</span></li>)}</ul>
                </td></tr>}
              </Fragment>)}
            </tbody>
          </table>
          {!rows.length && <p className="py-4 text-muted-foreground">No team values available yet.</p>}
        </div>
      )}
    </section>
  );
}