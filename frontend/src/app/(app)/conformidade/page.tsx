import Link from "next/link";
import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { loadBase } from "@/services/loaders";
import { complianceService } from "@/services/epi/compliance.service";
import { PageHeader, PixelPhrase } from "@/components/ui/typography";
import { SimulatedBanner } from "@/components/epi/epi-ui";
import { ComplianceView } from "@/components/epi/compliance-view";

export const metadata: Metadata = { title: "Conformidade por turno" };

export default async function CompliancePage({ searchParams }: { searchParams: Promise<{ efeito?: string }> }) {
  await requireSession("compliance:view");
  const { efeito } = await searchParams;
  const zero = efeito === "0";
  const [{ lookups }, report] = await Promise.all([loadBase(), complianceService.report({ effect: zero ? 0 : undefined })]);

  return (
    <>
      <PageHeader
        eyebrow="Segurança do trabalho · Hipótese da fadiga"
        title={<>Conformidade ao longo do <PixelPhrase>turno</PixelPhrase></>}
        lead={["A não conformidade cresce com as horas de trabalho?", "Taxa por hora do turno com margem de erro, comparação dos 4 turnos, mapa de calor e EPIs que mais faltam."]}
      />
      {(report.simulated || !report.scheduleConfirmed) && (
        <SimulatedBanner>
          {report.simulated && <><strong className="font-medium">Dados simulados.</strong> Os números servem para validar a tela e a análise, não para concluir nada sobre o porto. </>}
          {!report.scheduleConfirmed && <>A escala de turnos (4 turnos de 6 h) ainda precisa ser confirmada na visita. </>}
          {report.simulated && (
            zero ? (
              <Link href="/conformidade" className="underline underline-offset-4">Voltar ao efeito simulado</Link>
            ) : (
              <Link href="/conformidade?efeito=0" className="underline underline-offset-4">Testar com o efeito zerado</Link>
            )
          )}
        </SimulatedBanner>
      )}
      <ComplianceView report={report} lookups={lookups} />
    </>
  );
}
