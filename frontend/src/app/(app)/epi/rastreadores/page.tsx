import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { loadBase } from "@/services/loaders";
import { epiIncidentsService, trackersService } from "@/services/epi/epi.service";
import { PageHeader, PixelPhrase } from "@/components/ui/typography";
import { EpiTabs, PrivacyNote } from "@/components/epi/epi-ui";
import { TrackersMap } from "@/components/epi/trackers-map";
import { privacyService } from "@/services/epi/vision.service";

export const metadata: Metadata = { title: "Rastreadores de EPI" };

export default async function TrackersPage() {
  await requireSession("trackers:view");
  const [{ lookups, areas }, trackers, incidents, privacy] = await Promise.all([loadBase(), trackersService.list(), epiIncidentsService.list(), privacyService.get()]);
  return (
    <>
      <PageHeader
        eyebrow="Segurança do trabalho · EPI Vision"
        title={<>Rastreadores nos <PixelPhrase>EPIs</PixelPhrase></>}
        lead={["Onde cada EPI está agora.", "Alerta quando a câmera vê a pessoa sem o EPI e a tag dele está em outro lugar. Posições fictícias."]}
      />
      <EpiTabs current="/epi/rastreadores" canTrackers />
      <PrivacyNote anonymous={privacy.anonymousByDefault} />
      <TrackersMap areas={areas} trackers={trackers} incidents={incidents} lookups={lookups} nowMs={Date.now()} />
    </>
  );
}
