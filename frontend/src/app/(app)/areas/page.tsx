import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { loadBase } from "@/services/loaders";
import { alertsService } from "@/services/monitoring.service";
import { rulesService } from "@/services/rules.service";
import { PageHeader, PixelPhrase } from "@/components/ui/typography";
import { AreasExplorer } from "@/components/domain/areas-explorer";
import type { AreaStatus } from "@/components/domain/port-map";

export const metadata: Metadata = { title: "Áreas e câmeras" };

export default async function AreasPage({ searchParams }: { searchParams: Promise<{ area?: string }> }) {
  await requireSession("areas:view");
  const { area } = await searchParams;
  const [{ areas, cameras, roles, lookups }, alerts, rules] = await Promise.all([loadBase(), alertsService.list(), rulesService.list()]);
  const status: Record<string, AreaStatus> = {};
  for (const a of alerts) {
    if (a.status === "resolvido" || a.type === "camera_offline") continue;
    status[a.areaId] = a.severity === "critico" ? "critico" : status[a.areaId] ?? "atencao";
  }
  return (
    <>
      <PageHeader
        eyebrow="Áreas e câmeras"
        title={
          <>
            Mapa do <PixelPhrase>porto</PixelPhrase>
          </>
        }
        lead={[`${areas.length} áreas, ${areas.filter((a) => a.level === "restrito").length} restritas.`, "Clique numa área para ver ocupação, câmeras e quem pode entrar."]}
      />
      <AreasExplorer areas={areas} cameras={cameras} rules={rules} roles={roles} status={status} lookups={lookups} initialId={typeof area === "string" ? area : undefined} />
    </>
  );
}
