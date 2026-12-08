import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { loadBase } from "@/services/loaders";
import { alertsService, passagesService } from "@/services/monitoring.service";
import { PageHeader, PixelPhrase } from "@/components/ui/typography";
import { LiveGrid } from "@/components/domain/live-grid";

export const metadata: Metadata = { title: "Ao vivo" };

export default async function LivePage({ searchParams }: { searchParams: Promise<{ area?: string }> }) {
  await requireSession("live:view");
  const { area } = await searchParams;
  const [{ cameras, lookups }, alerts, passages] = await Promise.all([loadBase(), alertsService.list(), passagesService.recent(30)]);
  const online = cameras.filter((c) => c.status === "online").length;

  return (
    <>
      <PageHeader
        eyebrow="Ao vivo"
        title={
          <>
            Grade de <PixelPhrase>câmeras</PixelPhrase>
          </>
        }
        lead={[`${online} de ${cameras.length} câmeras online.`, "Câmeras com alerta aparecem primeiro, com borda vermelha. Clique para abrir em foco."]}
      />
      <LiveGrid cameras={cameras} alerts={alerts} passages={passages} lookups={lookups} initialArea={typeof area === "string" ? area : undefined} />
    </>
  );
}
