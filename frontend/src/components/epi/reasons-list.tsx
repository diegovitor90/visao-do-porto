"use client";

import { useMemo, useState } from "react";
import { Plus, Send } from "lucide-react";
import type { RemovalReason, RemovalReport } from "@/types/epi";
import type { Lookups } from "@/services/lookups";
import { removalReportsService } from "@/services/epi/epi.service";
import { useSession } from "@/components/shell/session-provider";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/kpi";
import { Card, Tray } from "@/components/ui/surface";
import { MetaLabel, MicroLabel } from "@/components/ui/typography";
import { EPI_LABEL, REASON_LABEL, REPORT_STATUS_LABEL } from "@/lib/epi-labels";
import { cn, fmt } from "@/lib/utils";
import { ReasonForm } from "./reason-form";

/** Item 8: motivos registrados (voz do trabalhador) + encaminhamento ao SESMT. */
export function ReasonsList({ initial, lookups }: { initial: RemovalReport[]; lookups: Lookups }) {
  const { actor, can } = useSession();
  const [list, setList] = useState(initial);
  const [open, setOpen] = useState(false);

  const ranking = useMemo(() => {
    const m = new Map<RemovalReason, number>();
    for (const r of list) m.set(r.reason, (m.get(r.reason) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [list]);
  const max = ranking[0]?.[1] ?? 1;

  async function forward(r: RemovalReport) {
    const { status } = await removalReportsService.forward(r.id, actor);
    setList((l) => l.map((x) => (x.id === r.id ? { ...x, status } : x)));
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_380px]">
      <Tray>
        <div className="corner-squircle overflow-hidden rounded-2xl bg-muted shadow-soft">
          {list.length === 0 && <Empty title="Nenhum motivo registrado" />}
          <ul>
            {list.map((r) => (
              <li key={r.id} className="flex flex-wrap items-start gap-3 border-t border-border/60 px-4 py-3 first:border-t-0">
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium">{REASON_LABEL[r.reason]} · {EPI_LABEL[r.item]}</p>
                  {r.note && <p className="mt-0.5 text-[13px] text-foreground/75">“{r.note}”</p>}
                  <MetaLabel className="mt-1 block">
                    {fmt.dateTime(r.at)} · {r.anonymous ? "anônimo" : r.personId ? lookups.people[r.personId]?.name : "pessoa oculta"} · {r.reportedBy === "trabalhador" ? "informado pelo trabalhador" : "registrado pelo supervisor"}
                    {r.incidentId ? ` · ${r.incidentId}` : ""}
                  </MetaLabel>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn("font-pixel text-[10px] tracking-wider uppercase", r.status === "registrado" ? "text-amber-700 dark:text-amber-400" : r.status === "resolvido" ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground")}>
                    {REPORT_STATUS_LABEL[r.status]}
                  </span>
                  {r.status === "registrado" && can("epi:handle") && (
                    <Button size="sm" variant="secondary" icon={<Send className="size-3.5" />} onClick={() => forward(r)}>SESMT</Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Tray>

      <div className="flex flex-col gap-3 self-start">
        <Tray>
          <Card className="p-5">
            <MicroLabel>Motivos mais citados</MicroLabel>
            <ul className="mt-3 flex flex-col gap-2">
              {ranking.map(([reason, n]) => (
                <li key={reason}>
                  <div className="flex justify-between text-[13px]"><span>{REASON_LABEL[reason]}</span><span className="font-mono tabular-nums">{n}</span></div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-foreground/10"><div className="h-full rounded-full bg-primary" style={{ width: `${(n / max) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[11px] leading-snug text-muted-foreground">Calor e tamanho errado apontam para troca de modelo de EPI, não para punição.</p>
          </Card>
        </Tray>
        {can("epi:reason") && (
          <Tray>
            <Card className="p-5">
              {!open ? (
                <Button icon={<Plus className="size-4" />} onClick={() => setOpen(true)}>Registrar motivo</Button>
              ) : (
                <ReasonForm lookups={lookups} onDone={(r) => setList((l) => [r, ...l])} />
              )}
            </Card>
          </Tray>
        )}
      </div>
    </div>
  );
}
