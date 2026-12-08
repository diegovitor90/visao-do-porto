import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronLeft } from "lucide-react";
import { requireSession } from "@/lib/auth/server";
import { loadBase } from "@/services/loaders";
import { alertsService, passagesService } from "@/services/monitoring.service";
import { CameraFeed } from "@/components/domain/camera-feed";
import { Card, Tray } from "@/components/ui/surface";
import { Avatar } from "@/components/ui/avatar";
import { Eyebrow, MetaLabel, MicroLabel } from "@/components/ui/typography";
import { maskStreamUrl } from "@/lib/security/mask";
import { cn, fmt } from "@/lib/utils";
import { CameraActions } from "./camera-actions";

export const metadata: Metadata = { title: "Câmera em foco" };

export default async function CameraFocusPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSession("live:view");
  const { id } = await params;
  const [{ cameras, lookups }, alerts, passages] = await Promise.all([loadBase(), alertsService.list(), passagesService.recent(50)]);
  const camera = cameras.find((c) => c.id === id);
  if (!camera) notFound();

  const area = lookups.areas[camera.areaId];
  const mine = passages.filter((p) => p.cameraId === camera.id);
  const alert = alerts.find((a) => a.cameraId === camera.id && a.status !== "resolvido" && a.type !== "camera_offline") ?? null;
  const last = mine[0];
  const lastPerson = last?.personId ? lookups.people[last.personId] : null;
  const now = Date.now();
  const windowMin = 15;

  return (
    <>
      <Link href="/ao-vivo" className="mb-6 inline-flex items-center gap-1 text-[13px] text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> Grade de câmeras
      </Link>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow className="mb-3">{camera.code} · {camera.direction}</Eyebrow>
          <h1 className="text-3xl font-[450] tracking-[-0.06em]">{camera.name}</h1>
          <p className="ms-0.5 mt-2 text-sm text-foreground/55">
            {area?.name} · limiar {camera.threshold}% · stream <span className="font-mono">{maskStreamUrl(camera.streamUrl)}</span>
          </p>
        </div>
        <CameraActions alertId={alert?.id ?? null} cameraCode={camera.code} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <Tray>
          <CameraFeed
            camera={camera}
            areaName={area?.name}
            size="lg"
            alert={!!alert}
            detection={
              last && camera.status === "online"
                ? { label: lastPerson?.name ?? "Desconhecido", similarity: last.similarity, tone: !lastPerson ? "desconhecido" : last.result === "alerta" ? "alerta" : "ok" }
                : null
            }
          />
          <div className="px-2 pt-4 pb-2">
            <div className="flex items-center justify-between">
              <MetaLabel>Linha do tempo · últimos {windowMin} min</MetaLabel>
              <MetaLabel>agora</MetaLabel>
            </div>
            <div className="relative mt-2 h-8 rounded-full bg-muted shadow-soft-sm">
              {mine
                .filter((p) => now - new Date(p.at).getTime() < windowMin * 60_000)
                .map((p) => {
                  const pos = 100 - ((now - new Date(p.at).getTime()) / (windowMin * 60_000)) * 100;
                  return (
                    <span
                      key={p.id}
                      title={`${fmt.time(p.at)} · ${p.personId ? lookups.people[p.personId]?.name : "desconhecido"}`}
                      className={cn("absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full", p.result === "alerta" ? "bg-rose-400" : "bg-emerald-400")}
                      style={{ left: `${Math.max(2, Math.min(98, pos))}%` }}
                    />
                  );
                })}
            </div>
          </div>
        </Tray>

        <Tray>
          <Card className="h-full">
            <div className="px-4 pt-4 pb-2">
              <MicroLabel>Detecções</MicroLabel>
            </div>
            {mine.length === 0 && <p className="px-4 pb-4 text-sm text-muted-foreground">Sem leituras recentes.</p>}
            <ul>
              {mine.map((p) => {
                const person = p.personId ? lookups.people[p.personId] : null;
                return (
                  <li key={p.id} className="flex items-center gap-3 border-t border-border/60 px-4 py-2.5">
                    {person ? <Avatar name={person.name} hue={person.hue} size={28} /> : <span className="inline-flex size-7 items-center justify-center rounded-full bg-amber-400/15 font-mono text-xs text-amber-700 dark:text-amber-300">?</span>}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium">{person?.name ?? "Desconhecido"}</p>
                      <p className="font-mono text-[11px] text-muted-foreground">{fmt.time(p.at)} · {p.similarity ?? "—"}%</p>
                    </div>
                    <MicroLabel className={p.result === "alerta" ? "text-rose-700 dark:text-rose-400" : "text-emerald-700 dark:text-emerald-400/80"}>{p.result}</MicroLabel>
                  </li>
                );
              })}
            </ul>
          </Card>
        </Tray>
      </div>
    </>
  );
}
