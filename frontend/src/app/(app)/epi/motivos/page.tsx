import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { can } from "@/lib/auth/permissions";
import { loadBase } from "@/services/loaders";
import { removalReportsService } from "@/services/epi/epi.service";
import { PageHeader, PixelPhrase } from "@/components/ui/typography";
import { EpiTabs } from "@/components/epi/epi-ui";
import { ReasonsList } from "@/components/epi/reasons-list";

export const metadata: Metadata = { title: "Motivos de retirada" };

export default async function ReasonsPage() {
  const s = await requireSession("epi:view");
  const [{ lookups }, reports] = await Promise.all([loadBase(), removalReportsService.list()]);
  return (
    <>
      <PageHeader
        eyebrow="Segurança do trabalho · NR-6"
        title={<>Por que o EPI <PixelPhrase>saiu</PixelPhrase></>}
        lead={["A voz do trabalhador entra no sistema.", "Calor, tamanho errado, EPI danificado: o registro vai para o SESMT avaliar e trocar o EPI, como pede a NR-6."]}
      />
      <EpiTabs current="/epi/motivos" canTrackers={can(s.role, "trackers:view")} />
      <ReasonsList initial={reports} lookups={lookups} />
    </>
  );
}
