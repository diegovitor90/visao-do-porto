"use client";

import Link from "next/link";
import { useState } from "react";
import { Plus } from "lucide-react";
import type { AccessRule, Area, Camera, JobRole } from "@/types/domain";
import type { Lookups } from "@/services/lookups";
import { useSession } from "@/components/shell/session-provider";
import { ButtonLink } from "@/components/ui/button";
import { LevelLabel, Tag } from "@/components/ui/badges";
import { Card, Frame, Tray } from "@/components/ui/surface";
import { MetaLabel, MicroLabel } from "@/components/ui/typography";
import { cn, daysLabel } from "@/lib/utils";
import { MapLegend, PortMap, type AreaStatus } from "./port-map";

export function AreasExplorer({
  areas,
  cameras,
  rules,
  roles,
  status,
  lookups,
  initialId,
}: {
  areas: Area[];
  cameras: Camera[];
  rules: AccessRule[];
  roles: JobRole[];
  status: Record<string, AreaStatus>;
  lookups: Lookups;
  initialId?: string;
}) {
  const { can } = useSession();
  const [sel, setSel] = useState(initialId && areas.some((a) => a.id === initialId) ? initialId : areas[1]?.id);
  const area = areas.find((a) => a.id === sel);
  const areaCams = cameras.filter((c) => c.areaId === sel);
  const areaRules = rules.filter((r) => r.areaIds.includes(sel ?? ""));
  const pct = area ? Math.round((area.occupancy / area.capacity) * 100) : 0;

  return (
    <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
      <section>
        <div className="mb-3 flex items-center justify-between px-1">
          <MapLegend />
          {can("areas:edit") && (
            <ButtonLink href="/areas/nova" size="sm" variant="secondary" icon={<Plus className="size-3.5" />}>
              Nova área
            </ButtonLink>
          )}
        </div>
        <Frame className="p-3">
          <PortMap areas={areas} cameras={cameras} status={status} selectedId={sel} onSelect={setSel} />
        </Frame>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {areas.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => setSel(a.id)}
                aria-pressed={sel === a.id}
                className={cn(
                  "h-7 rounded-full px-3 text-[13px] transition-[color,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  sel === a.id ? "bg-foreground/15 text-foreground" : "bg-muted text-muted-foreground hover:text-foreground",
                )}
              >
                {a.name}
              </button>
            </li>
          ))}
        </ul>
      </section>

      {area && (
        <Tray className="self-start">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <LevelLabel level={area.level} />
              <MetaLabel>{area.code}</MetaLabel>
            </div>
            <h2 className="mt-2 text-2xl font-[450] tracking-[-0.05em]">{area.name}</h2>
            {area.info && (
              <div className="mt-2">
                <p className="text-[13px] text-foreground/80">{area.info.profile}</p>
                {area.info.operator && <p className="mt-0.5 text-[13px] text-muted-foreground">Operação: {area.info.operator}</p>}
                {area.info.facts && area.info.facts.length > 0 && (
                  <ul className="mt-3 flex flex-col gap-1">
                    {area.info.facts.map((f) => (
                      <li key={f} className="flex gap-2 text-[13px] leading-snug">
                        <span aria-hidden className="mt-[7px] size-1 shrink-0 rounded-full bg-primary" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            {status[area.id] && (
              <p className={cn("mt-1 text-[13px]", status[area.id] === "critico" ? "text-rose-700 dark:text-rose-300" : "text-amber-700 dark:text-amber-300")}>
                Alerta {status[area.id] === "critico" ? "crítico" : "de atenção"} ativo nesta área.{" "}
                <Link href="/alertas" className="underline underline-offset-4">Ver</Link>
              </p>
            )}

            <div className="mt-5">
              <div className="flex justify-between">
                <MetaLabel>Ocupação agora</MetaLabel>
                <span className="font-mono text-xs tabular-nums">{area.occupancy}/{area.capacity}</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/10">
                <div className={cn("h-full rounded-full", pct > 85 ? "bg-amber-400" : "bg-foreground/70")} style={{ width: `${pct}%` }} />
              </div>
            </div>

            <div className="mt-5 border-t border-border/60 pt-4">
              <MicroLabel>Câmeras ({areaCams.length})</MicroLabel>
              <ul className="mt-2 flex flex-col gap-1">
                {areaCams.map((c) => (
                  <li key={c.id}>
                    <Link href={`/ao-vivo/${c.id}`} className="flex items-center justify-between rounded-lg px-2 py-1.5 text-[13px] hover:bg-foreground/[0.04]">
                      <span><span className="font-mono">{c.code}</span> · {c.name.split("·")[1]?.trim() ?? c.direction}</span>
                      <span className={cn("size-1.5 rounded-full", c.status === "online" ? "bg-emerald-400" : "bg-zinc-500")} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4 border-t border-border/60 pt-4">
              <MicroLabel>Quem pode entrar ({areaRules.length} regras)</MicroLabel>
              <ul className="mt-2 flex flex-col gap-1.5">
                {areaRules.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-2 text-[13px]">
                    <span className="truncate">
                      {r.targetType === "cargo" ? roles.find((x) => x.id === r.targetId)?.name : lookups.people[r.targetId]?.name}
                      {r.temporary && <Tag className="ml-2 border-amber-400/40 text-amber-700 dark:text-amber-300">temp</Tag>}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-muted-foreground">{r.start}-{r.end} · {daysLabel(r.days)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4 border-t border-border/60 pt-4">
              <MetaLabel>Responsáveis</MetaLabel>
              <p className="mt-1 text-[13px]">{area.responsibleIds.map((id) => lookups.users[id]?.name).join(", ")}</p>
            </div>

            <div className="mt-5 flex gap-2">
              <ButtonLink href={`/ao-vivo?area=${area.id}`} size="sm" arrow="right">Ver câmeras da área</ButtonLink>
              {can("rules:view") && <ButtonLink href="/regras" size="sm" variant="secondary">Regras</ButtonLink>}
            </div>
            {area.info && (
              <div className="mt-5 border-t border-border/60 pt-4">
                <MicroLabel>Fontes públicas</MicroLabel>
                <ul className="mt-2 flex flex-col gap-1">
                  {area.info.sources.map((src) => (
                    <li key={src.url}>
                      <a href={src.url} target="_blank" rel="noopener noreferrer" className="text-[12px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                        {src.label} ↗
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[11px] leading-snug text-muted-foreground/80">Capacidade, ocupação, câmeras e responsáveis desta área são fictícios.</p>
              </div>
            )}
          </Card>
        </Tray>
      )}
    </div>
  );
}
