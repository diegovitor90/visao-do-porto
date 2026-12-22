import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { areasService } from "@/services/areas.service";
import { epiIncidentsService } from "@/services/epi/epi.service";
import { isReal } from "@/lib/backend/registry";
import { buildLookups } from "@/services/lookups";
import { MobileHeader } from "@/components/mobile/mobile-header";
import { Eyebrow, MicroLabel } from "@/components/ui/typography";
import { ReasonForm } from "@/components/epi/reason-form";
import { missingSummary } from "@/components/epi/epi-ui";
import { relative } from "@/lib/utils";

export const metadata: Metadata = { title: "Meu painel" };

/**
 * O trabalhador vê só as ocorrências dele. Com o backend real, quem filtra é o epi_incident
 * (pelo token do login); nos dados de teste, filtramos pela matrícula.
 */
export default async function SelfPage() {
  const s = await requireSession("self:view");
  const [areas, all] = await Promise.all([areasService.list(), epiIncidentsService.list().catch(() => [])]);
  const mine = isReal("incident") ? all : all.filter((i) => i.personId === s.matricula);
  const lookups = buildLookups({ areas });
  const now = Date.now();

  return (
    <>
      <MobileHeader />
      <div className="flex flex-col gap-6 px-4 pt-6 pb-10">
        <div>
          <Eyebrow className="mb-2">Olá, {s.name.split(" ")[0]}</Eyebrow>
          <h1 className="text-[1.75rem] leading-tight font-[450] tracking-[-0.05em]">Seu uso de EPI</h1>
          <p className="mt-1 text-sm text-muted-foreground">Você vê só os seus registros. O objetivo é corrigir o ambiente, não punir.</p>
        </div>

        <section>
          <MicroLabel className="mb-2 block px-1">Ocorrências ({mine.length})</MicroLabel>
          <ul className="flex flex-col gap-2">
            {mine.map((i) => (
              <li key={i.id} className="rounded-2xl bg-muted p-4 shadow-soft">
                <p className="text-sm font-medium">{missingSummary(i.checks)}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {lookups.areas[i.areaId]?.name ?? i.areaId} · {i.occurrences}× · {relative(i.lastAt, now)} · {i.status}
                </p>
              </li>
            ))}
            {mine.length === 0 && <li className="rounded-2xl bg-muted p-4 text-sm text-muted-foreground">Nenhuma ocorrência. Bom trabalho.</li>}
          </ul>
        </section>

        <section className="rounded-2xl bg-muted/60 p-4 shadow-soft-sm">
          <MicroLabel>NR-6</MicroLabel>
          <p className="mt-0.5 mb-4 text-[15px] font-medium">Algum EPI está ruim ou atrapalhando?</p>
          <ReasonForm lookups={lookups} reportedBy="trabalhador" defaultPersonId={s.matricula} selfOnly compact />
        </section>
      </div>
    </>
  );
}
