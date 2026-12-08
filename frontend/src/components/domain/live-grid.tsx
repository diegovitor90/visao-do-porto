"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Maximize2 } from "lucide-react";
import type { Alert, Camera, Passage } from "@/types/domain";
import type { Lookups } from "@/services/lookups";
import { Segmented } from "@/components/ui/tabs";
import { Select } from "@/components/ui/form";
import { Tray } from "@/components/ui/surface";
import { Avatar } from "@/components/ui/avatar";
import { MicroLabel, SectionTitle } from "@/components/ui/typography";
import { cn, fmt } from "@/lib/utils";
import { CameraFeed, type Detection } from "./camera-feed";

export function LiveGrid({
  cameras,
  alerts,
  passages,
  lookups,
  initialArea,
}: {
  cameras: Camera[];
  alerts: Alert[];
  passages: Passage[];
  lookups: Lookups;
  initialArea?: string;
}) {
  const [area, setArea] = useState(initialArea && lookups.areas[initialArea] ? initialArea : "todas");
  const [status, setStatus] = useState<"todas" | "online" | "offline">("todas");
  const [layout, setLayout] = useState<"2" | "3">("3");

  const alertByCam = useMemo(() => {
    const m: Record<string, Alert> = {};
    for (const a of alerts) if (a.status !== "resolvido" && a.type !== "camera_offline") m[a.cameraId] = a;
    return m;
  }, [alerts]);

  const lastByCam = useMemo(() => {
    const m: Record<string, Passage> = {};
    for (const p of passages) if (!m[p.cameraId]) m[p.cameraId] = p;
    return m;
  }, [passages]);

  const list = cameras
    .filter((c) => (area === "todas" || c.areaId === area) && (status === "todas" || c.status === status))
    .sort((a, b) => Number(!!alertByCam[b.id]) - Number(!!alertByCam[a.id]));

  function detectionFor(c: Camera): Detection | null {
    const p = lastByCam[c.id];
    if (!p || c.status === "offline") return null;
    const person = p.personId ? lookups.people[p.personId] : null;
    return {
      label: person?.name ?? "Desconhecido",
      similarity: p.similarity,
      tone: !person ? "desconhecido" : p.result === "alerta" ? "alerta" : "ok",
    };
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="sr-only" htmlFor="lv-area">Área</label>
        <Select id="lv-area" value={area} onChange={(e) => setArea(e.target.value)} className="w-48">
          <option value="todas">Todas as áreas</option>
          {Object.values(lookups.areas).map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </Select>
        <Segmented
          label="Status"
          value={status}
          onChange={setStatus}
          options={[
            { value: "todas", label: "Todas" },
            { value: "online", label: "Online" },
            { value: "offline", label: "Offline" },
          ]}
        />
        <div className="ml-auto">
          <Segmented label="Layout" value={layout} onChange={setLayout} options={[{ value: "2", label: "2x2" }, { value: "3", label: "3x3" }]} />
        </div>
      </div>

      <Tray className={cn("grid gap-2", layout === "2" ? "md:grid-cols-2" : "md:grid-cols-2 xl:grid-cols-3")}>
        {list.map((c) => (
          <Link
            key={c.id}
            href={`/ao-vivo/${c.id}`}
            className="group relative rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <CameraFeed camera={c} areaName={lookups.areas[c.areaId]?.name} detection={detectionFor(c)} alert={!!alertByCam[c.id]} />
            <span className="absolute right-2.5 bottom-2.5 inline-flex size-7 items-center justify-center rounded-md bg-black/55 text-white/80 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
              <Maximize2 className="size-3.5" />
              <span className="sr-only">Abrir {c.code} em foco</span>
            </span>
          </Link>
        ))}
        {list.length === 0 && <p className="p-8 text-center text-sm text-muted-foreground md:col-span-3">Nenhuma câmera com esses filtros.</p>}
      </Tray>

      <section className="mt-8">
        <SectionTitle label="Leituras" title="Últimos rostos lidos" />
        <Tray>
          <ul className="no-scrollbar flex gap-2 overflow-x-auto">
            {passages.slice(0, 10).map((p) => {
              const person = p.personId ? lookups.people[p.personId] : null;
              const inner = (
                <>
                  {person ? <Avatar name={person.name} hue={person.hue} size={32} /> : <span className="inline-flex size-8 items-center justify-center rounded-full bg-amber-400/15 font-mono text-xs text-amber-700 dark:text-amber-300">?</span>}
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium">{person?.name ?? "Não identificado"}</p>
                    <p className="truncate text-xs font-light text-muted-foreground">
                      {lookups.areas[p.areaId]?.name} · <span className="font-mono">{fmt.time(p.at)}</span>
                    </p>
                  </div>
                  <MicroLabel className={p.result === "alerta" ? "text-rose-700 dark:text-rose-400" : "text-emerald-700 dark:text-emerald-400/80"}>{p.result}</MicroLabel>
                </>
              );
              return (
                <li key={p.id} className="shrink-0">
                  {person ? (
                    <Link href={`/pessoas/${person.id}`} className="flex w-64 items-center gap-3 rounded-2xl bg-muted p-3 shadow-soft transition-shadow duration-150 hover:shadow-soft-md">
                      {inner}
                    </Link>
                  ) : (
                    <div className="flex w-64 items-center gap-3 rounded-2xl bg-muted p-3 shadow-soft">{inner}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </Tray>
      </section>
    </>
  );
}
