import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { can } from "@/lib/auth/permissions";
import { loadBase } from "@/services/loaders";
import { epiIncidentsService, epiRequirementsService } from "@/services/epi/epi.service";
import { privacyService } from "@/services/epi/vision.service";
import { PageHeader, PixelPhrase } from "@/components/ui/typography";
import { EpiTabs, PrivacyNote } from "@/components/epi/epi-ui";
import { IncidentsBoard } from "@/components/epi/incidents-board";

export const metadata: Metadata = { title: "EPI" };

export default async function EpiPage() {
  const s = await requireSession("epi:view");
  const [{ lookups }, incidents, requirements, privacy] = await Promise.all([
    loadBase(),
    epiIncidentsService.list(),
    epiRequirementsService.list(),
    privacyService.get(),
  ]);

  return (
    <>
      <PageHeader
        eyebrow="Segurança do trabalho · EPI Vision"
        title={<>Uso de <PixelPhrase>EPI</PixelPhrase></>}
        lead={["Ausente é diferente de não visível.", "Detecções repetidas viram uma ocorrência só, com as câmeras que viram a mesma pessoa."]}
      />
      <EpiTabs current="/epi" canTrackers={can(s.role, "trackers:view")} />
      <PrivacyNote anonymous={privacy.anonymousByDefault} />
      <IncidentsBoard initial={incidents} requirements={requirements} lookups={lookups} nowMs={Date.now()} blurFaces={privacy.blurFacesInEvidence} />
    </>
  );
}
