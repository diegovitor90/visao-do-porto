"use client";

import { useState } from "react";
import type { Area } from "@/types/domain";
import type { EpiIncident, EpiTracker } from "@/types/epi";
import type { Lookups } from "@/services/lookups";
import { PortMap } from "@/components/domain/port-map";
import { Card, Frame, Tray } from "@/components/ui/surface";
import { MetaLabel, MicroLabel } from "@/components/ui/typography";
import { EPI_LABEL } from "@/lib/epi-labels";
import { cn, relative } from "@/lib/utils";

const DOT: Record<EpiTracker["status"], string> = {
  ok: "fill-emerald-500 dark:fill-emerald-400",
  divergente: "fill-amber-500 dark:fill-amber-400",
  sem_sinal: "fill-zinc-400",
};
const STATUS_LABEL: Record<EpiTracker["status"], string> = { ok: "OK", divergente: "Divergente da câmera", sem_sinal: "Sem sinal" };

/** Item 6: tags nos EPIs sobre o mapa, destacando quando câmera e rastreador não batem. */
export function TrackersMap({
  areas,
  trackers,
  incidents,
  lookups,
  nowMs,
}: {
  areas: Area[];
  trackers: EpiTracker[];
  incidents: EpiIncident[];
  lookups: Lookups;
  nowMs: number;
}) {
  const [sel, setSel] = useState<string | null>(trackers.find((t) => t.status !== "ok")?.id ?? null);
  const current = trackers.find((t) => t.id === sel) ?? null;
  const mismatch = incidents.filter((i) => i.kind === "rastreador" && i.status !== "resolvido");
  const sorted = [...trackers].sort((a, b) => (a.status === "ok" ? 1 : 0) - (b.status === "ok" ? 1 : 0));

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_360px]">
      <Tray>
        <Frame className="p-2">
          <div className="relative">
            <PortMap areas={areas} />
            <svg viewBox="0 0 1000 560" className="absolute inset-0 h-full w-full" role="group" aria-label="Rastreadores">
              {trackers.map((t) => (
                <g key={t.id} className="cursor-pointer" onClick={() => setSel(t.id)}>
                  {t.status !== "ok" && <circle cx={t.x} cy={t.y} r="14" className={cn(DOT[t.status], "animate-pulse-soft opacity-25")} />}
                  <circle cx={t.x} cy={t.y} r={sel === t.id ? 7 : 5} className={cn(DOT[t.status], "stroke-background")} strokeWidth="2" />
                  <title>{`${t.tag} · ${EPI_LABEL[t.item]} · ${STATUS_LABEL[t.status]}`}</title>
                </g>
              ))}
            </svg>
          </div>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 px-2 pt-2">
            {(["ok", "divergente", "sem_sinal"] as const).map((s) => (
              <li key={s} className="flex items-center gap-1.5">
                <svg viewBox="0 0 10 10" className="size-2.5" aria-hidden><circle cx="5" cy="5" r="5" className={DOT[s]} /></svg>
                <MetaLabel>{STATUS_LABEL[s]}</MetaLabel>
              </li>
            ))}
          </ul>
        </Frame>
      </Tray>

      <div className="flex flex-col gap-3">
        {current && (
          <Tray>
            <Card className="p-5">
              <MicroLabel className={current.status === "ok" ? undefined : "text-amber-700 dark:text-amber-300"}>{STATUS_LABEL[current.status]}</MicroLabel>
              <h3 className="mt-1 text-xl font-[450] tracking-[-0.04em]">{current.tag}</h3>
              <p className="text-[13px] text-muted-foreground">{EPI_LABEL[current.item]} · {lookups.areas[current.areaId]?.name}</p>
              <dl className="mt-4 grid grid-cols-3 gap-2">
                {[
                  ["Pessoa", current.personId ? lookups.people[current.personId]?.name : "Anônimo"],
                  ["Último sinal", relative(current.lastSeenAt, nowMs)],
                  ["Bateria", `${current.battery}%`],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-background px-3 py-2 shadow-soft-sm">
                    <MetaLabel>{k}</MetaLabel>
                    <dd className={cn("mt-0.5 truncate text-[13px]", k === "Bateria" && current.battery < 15 && "text-rose-700 dark:text-rose-300")}>{v}</dd>
                  </div>
                ))}
              </dl>
            </Card>
          </Tray>
        )}

        <Tray>
          <div className="px-3 pt-2 pb-1"><MicroLabel>Divergências abertas ({mismatch.length})</MicroLabel></div>
          <ul className="flex flex-col gap-1.5">
            {mismatch.map((i) => (
              <li key={i.id} className="rounded-2xl bg-muted p-3 text-[13px] shadow-soft-sm">
                <p>{i.trackerNote}</p>
                <MetaLabel className="mt-1 block">{lookups.areas[i.areaId]?.name} · {relative(i.lastAt, nowMs)}</MetaLabel>
              </li>
            ))}
            {mismatch.length === 0 && <li className="p-3 text-[13px] text-muted-foreground">Nenhuma divergência.</li>}
          </ul>
        </Tray>

        <Tray>
          <div className="px-3 pt-2 pb-1"><MicroLabel>Tags ({trackers.length})</MicroLabel></div>
          <ul className="flex flex-col">
            {sorted.map((t) => (
              <li key={t.id}>
                <button onClick={() => setSel(t.id)} aria-pressed={sel === t.id} className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[13px] outline-none hover:bg-foreground/[0.04] focus-visible:ring-2 focus-visible:ring-ring", sel === t.id && "bg-foreground/[0.06]")}>
                  <svg viewBox="0 0 10 10" className="size-2 shrink-0" aria-hidden><circle cx="5" cy="5" r="5" className={DOT[t.status]} /></svg>
                  <span className="font-mono">{t.tag}</span>
                  <span className="truncate text-muted-foreground">{EPI_LABEL[t.item]}</span>
                  <span className="ml-auto font-mono text-[11px] text-muted-foreground">{t.battery}%</span>
                </button>
              </li>
            ))}
          </ul>
        </Tray>
      </div>
    </div>
  );
}
