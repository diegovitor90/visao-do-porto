import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { loadBase } from "@/services/loaders";
import { epiIncidentsService } from "@/services/epi/epi.service";
import { MobileHeader } from "@/components/mobile/mobile-header";
import { Eyebrow } from "@/components/ui/typography";
import { ReasonForm } from "@/components/epi/reason-form";
import { EPI_LABEL } from "@/lib/epi-labels";

export const metadata: Metadata = { title: "Motivo de retirada do EPI" };

export default async function MobileReasonPage({ searchParams }: { searchParams: Promise<{ incidente?: string }> }) {
  await requireSession("epi:reason");
  const { incidente } = await searchParams;
  const [{ lookups }, incidents] = await Promise.all([loadBase(), epiIncidentsService.list()]);
  const inc = typeof incidente === "string" ? incidents.find((i) => i.id === incidente) : undefined;
  const item = inc?.checks.find((c) => c.state !== "ok")?.item;

  return (
    <>
      <MobileHeader back={{ href: "/m", label: "Voltar" }} />
      <div className="px-4 pt-6 pb-6">
        <Eyebrow className="mb-2">NR-6 · EPI</Eyebrow>
        <h1 className="mb-2 text-[1.75rem] leading-tight font-[450] tracking-[-0.05em]">Por que o EPI saiu?</h1>
        <p className="mb-5 text-sm text-muted-foreground">
          {inc ? `${lookups.areas[inc.areaId]?.name}${item ? ` · ${EPI_LABEL[item]}` : ""}. ` : ""}
          Pergunte ao trabalhador. Ele pode responder sem se identificar.
        </p>
        <ReasonForm lookups={lookups} incidentId={inc?.id ?? null} defaultItem={item} defaultPersonId={inc?.personId ?? null} reportedBy="trabalhador" compact />
      </div>
    </>
  );
}
