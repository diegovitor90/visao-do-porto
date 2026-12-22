import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { can } from "@/lib/auth/permissions";
import { loadBase } from "@/services/loaders";
import { epiRequirementsService } from "@/services/epi/epi.service";
import { PageHeader, PixelPhrase } from "@/components/ui/typography";
import { EpiTabs } from "@/components/epi/epi-ui";
import { RequirementsAdmin } from "@/components/epi/requirements-admin";

export const metadata: Metadata = { title: "Requisitos de EPI" };

export default async function RequirementsPage() {
  const s = await requireSession("epi:view");
  const [{ lookups }, requirements] = await Promise.all([loadBase(), epiRequirementsService.list()]);
  return (
    <>
      <PageHeader
        eyebrow="Segurança do trabalho · EPI Vision"
        title={<>O que cada área <PixelPhrase>exige</PixelPhrase></>}
        lead={["Por área, operação e função.", "O motor de regras do EPI Vision decide a conformidade com base nesta lista. Os exemplos não são a norma interna da EMAP."]}
      />
      <EpiTabs current="/epi/requisitos" canTrackers={can(s.role, "trackers:view")} />
      <RequirementsAdmin initial={requirements} lookups={lookups} />
    </>
  );
}
