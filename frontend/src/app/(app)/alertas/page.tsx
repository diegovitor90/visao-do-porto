import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { loadBase } from "@/services/loaders";
import { alertsService } from "@/services/monitoring.service";
import { PageHeader, PixelPhrase } from "@/components/ui/typography";
import { AlertsBoard } from "@/components/domain/alerts-board";

export const metadata: Metadata = { title: "Alertas" };

export default async function AlertsPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  await requireSession("alerts:view");
  const { id } = await searchParams;
  const [{ lookups }, alerts] = await Promise.all([loadBase(), alertsService.list()]);

  return (
    <>
      <PageHeader
        eyebrow="Alertas"
        title={
          <>
            Fila de <PixelPhrase>alertas</PixelPhrase>
          </>
        }
        lead={["Crítico primeiro, depois por horário.", "Abra a linha para comparar rosto, QR e regra antes de agir. Toda ação vai para a auditoria."]}
      />
      <AlertsBoard initial={alerts} lookups={lookups} nowMs={Date.now()} initialId={typeof id === "string" ? id : undefined} />
    </>
  );
}
