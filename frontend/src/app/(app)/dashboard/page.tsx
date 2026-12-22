import Link from "next/link";
import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import { requireSession } from "@/lib/auth/server";
import { loadBase } from "@/services/loaders";
import { alertsService, passagesService } from "@/services/monitoring.service";
import { PageHeader, PixelPhrase, SectionTitle } from "@/components/ui/typography";
import { ButtonLink } from "@/components/ui/button";
import { Card, Frame, Tray } from "@/components/ui/surface";
import { Kpi } from "@/components/ui/kpi";
import { SeverityDot, SeverityLabel } from "@/components/ui/badges";
import { MapLegend, PortMap, type AreaStatus } from "@/components/domain/port-map";
import { LiveFeed } from "@/components/domain/live-feed";
import { ALERT_TYPE_LABEL } from "@/lib/labels";
import { fmt, relative } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  await requireSession("dashboard:view");
  const [{ areas, cameras, lookups }, alerts, passages] = await Promise.all([loadBase(), alertsService.list(), passagesService.recent(20)]);
  const now = Date.now();

  const open = alerts.filter((a) => a.status !== "resolvido");
  const status: Record<string, AreaStatus> = {};
  for (const a of open) {
    if (a.type === "camera_offline") continue;
    if (a.severity === "critico") status[a.areaId] = "critico";
    else if (!status[a.areaId]) status[a.areaId] = "atencao";
  }
  const queue = [...open].sort((a, b) => (a.severity === "critico" ? -1 : 1) - (b.severity === "critico" ? -1 : 1) || b.at.localeCompare(a.at)).slice(0, 4);
  const online = cameras.filter((c) => c.status === "online").length;
  const inArea = areas.reduce((s, a) => s + a.occupancy, 0);
  const critical = open.filter((a) => a.severity === "critico").length;

  return (
    <>
      <PageHeader
        eyebrow="Central de operações"
        title={
          <>
            Porto <PixelPhrase>ao vivo</PixelPhrase>
          </>
        }
        lead={[
          `${open.length} alertas abertos, ${critical} crítico${critical === 1 ? "" : "s"}.`,
          "Mapa por status, fila de alertas e passagens em tempo real.",
        ]}
        actions={
          <>
            <ButtonLink href="/ao-vivo" variant="secondary">Ver câmeras</ButtonLink>
            <ButtonLink href="/alertas" arrow="right">Tratar alertas</ButtonLink>
          </>
        }
      />

      <Tray className="mb-8 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Passagens hoje" value="1.284" hint="+8% sobre a média do dia" />
        <Kpi label="Alertas abertos" value={open.length} tone={critical ? "alert" : "default"} hint={`${critical} crítico · SLA 5 min`} />
        <Kpi label="Pessoas em área" value={inArea} hint={`${areas.length} áreas monitoradas`} />
        <Kpi label="Câmeras online" value={`${online}/${cameras.length}`} hint={online < cameras.length ? `${cameras.length - online} sem sinal` : "todas operando"} />
      </Tray>

      <div className="grid gap-6 xl:grid-cols-[1.65fr_1fr]">
        <section>
          <SectionTitle label="Mapa" title="Áreas por status" action={<MapLegend />} />
          <Frame className="p-3">
            <PortMap areas={areas} cameras={cameras} status={status} hrefBase="/areas?area=" />
          </Frame>
        </section>

        <div className="flex flex-col gap-6">
          <section>
            <SectionTitle label="Fila" title="Alertas abertos" action={<ButtonLink href="/alertas" variant="link" size="sm" arrow="right">Ver todos</ButtonLink>} />
            <Tray>
              <Card>
                <ul>
                  {queue.map((a) => (
                    <li key={a.id} className="border-t border-border/60 first:border-t-0">
                      <Link
                        href={`/alertas?id=${a.id}`}
                        className="flex items-center gap-3 px-4 py-3 outline-none transition-colors duration-150 hover:bg-white/[0.03] focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <SeverityDot severity={a.severity} pulse={a.severity === "critico"} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <SeverityLabel severity={a.severity} />
                            <span className="truncate text-[13px] font-medium">{ALERT_TYPE_LABEL[a.type]}</span>
                          </div>
                          <p className="truncate text-xs font-light text-muted-foreground">
                            {lookups.areas[a.areaId]?.name} · {a.personId ? lookups.people[a.personId]?.name : a.qrCode ?? lookups.cameras[a.cameraId]?.code}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono text-[11px] text-muted-foreground">{fmt.time(a.at)}</p>
                          <p className="font-mono text-[10px] text-muted-foreground/70">{relative(a.at, now)}</p>
                        </div>
                        <ChevronRight className="size-4 text-muted-foreground" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </Card>
            </Tray>
          </section>

          <section>
            <SectionTitle label="Feed" title="Passagens em tempo real" />
            <Tray>
              <Card className="py-1">
                <LiveFeed initial={passages} lookups={lookups} />
              </Card>
            </Tray>
          </section>
        </div>
      </div>
    </>
  );
}
