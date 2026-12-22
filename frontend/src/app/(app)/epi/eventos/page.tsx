import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { can } from "@/lib/auth/permissions";
import { isReal } from "@/lib/backend/registry";
import { visionEventsService } from "@/services/epi/vision-events.service";
import { PageHeader, PixelPhrase } from "@/components/ui/typography";
import { EpiTabs } from "@/components/epi/epi-ui";
import { VisionEventsBoard } from "./events-board";

export const metadata: Metadata = { title: "Eventos da câmera" };

export default async function VisionEventsPage() {
  const session = await requireSession("epi:view");
  const events = await visionEventsService.list();
  return (
    <>
      <PageHeader
        eyebrow="Segurança do trabalho · Pipeline de visão"
        title={<>Eventos da <PixelPhrase>câmera</PixelPhrase></>}
        lead={["O que o pipeline de visão detectou nas zonas.", isReal("spring") ? "Dados do Spring Boot (/api/v1/eventos)." : "Eventos de exemplo: ligue SPRING_API_URL para ver os reais."]}
      />
      <EpiTabs current="/epi/eventos" canTrackers={can(session.role, "trackers:view")} />
      <VisionEventsBoard initial={events} canReview={can(session.role, "epi:handle")} evidence={isReal("vision")} />
    </>
  );
}
