import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronLeft } from "lucide-react";
import { requireSession } from "@/lib/auth/server";
import { loadBase } from "@/services/loaders";
import { passagesService } from "@/services/monitoring.service";
import { rulesService } from "@/services/rules.service";
import { FacePlaceholder } from "@/components/ui/avatar";
import { LevelLabel, Tag } from "@/components/ui/badges";
import { Card, Tray } from "@/components/ui/surface";
import { Eyebrow, MetaLabel, MicroLabel, SectionTitle } from "@/components/ui/typography";
import { PERSON_TYPE_LABEL } from "@/lib/labels";
import { maskCpf } from "@/lib/security/mask";
import { cn, daysLabel, fmt, relative } from "@/lib/utils";
import { BlockToggle, CpfField } from "./person-actions";
import { TrainingsPanel } from "./trainings-panel";
import { trainingsService } from "@/services/trainings.service";

export const metadata: Metadata = { title: "Pessoa" };

export default async function PersonPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSession("people:view");
  const { id } = await params;
  const [{ people, roles, areas, lookups }, rules, passages] = await Promise.all([loadBase(), rulesService.list(), passagesService.byPerson(id)]);
  const trainings = await trainingsService.list(id).catch(() => []);
  const person = people.find((p) => p.id === id);
  if (!person) notFound();

  const role = roles.find((r) => r.id === person.jobRoleId);
  const applicable = rules.filter((r) => (r.targetType === "cargo" && r.targetId === person.jobRoleId) || (r.targetType === "pessoa" && r.targetId === person.id));
  const now = Date.now();

  const rows: [string, React.ReactNode][] = [
    ["Matrícula", <span key="m" className="font-mono">{person.matricula}</span>],
    ["CPF", <CpfField key="c" personId={person.id} masked={maskCpf(person.cpf)} />],
    ["Empresa", person.company],
    ["Tipo", PERSON_TYPE_LABEL[person.type]],
    ["Colete QR", <Tag key="q">{person.qrCode}</Tag>],
    ["Validade", person.validUntil ? fmt.date(person.validUntil) : "—"],
  ];

  return (
    <>
      <Link href="/pessoas" className="mb-6 inline-flex items-center gap-1 text-[13px] text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> Pessoas
      </Link>

      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <Tray className="self-start">
          <Card className="p-4">
            <FacePlaceholder name={person.name} hue={person.hue} label="Foto do cadastro" className="mb-4" />
            <Eyebrow className="mb-2">{role?.name}</Eyebrow>
            <h1 className="text-2xl font-[450] tracking-[-0.05em]">{person.name}</h1>
            <p className={cn("font-pixel mt-1 text-[10px] tracking-wider uppercase", person.status === "ativo" ? "text-emerald-700 dark:text-emerald-400/90" : "text-rose-700 dark:text-rose-400")}>
              {person.status}
            </p>
            <dl className="mt-4 flex flex-col">
              {rows.map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-3 border-t border-border/60 py-2.5">
                  <dt><MetaLabel>{k}</MetaLabel></dt>
                  <dd className="text-right text-[13px]">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4">
              <BlockToggle person={{ id: person.id, name: person.name, status: person.status }} />
            </div>
          </Card>
        </Tray>

        <div className="flex flex-col gap-8">
          <section>
            <SectionTitle label="Capacitações" title="Treinamentos e validade" />
            <Tray>
              <TrainingsPanel personId={person.id} initial={trainings} />
            </Tray>
          </section>

          <section>
            <SectionTitle label="Permissões" title="Regras que se aplicam" />
            <Tray className="grid gap-2 md:grid-cols-2">
              {applicable.map((r) => (
                <Card key={r.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <MicroLabel className={r.temporary ? "text-amber-700 dark:text-amber-400" : undefined}>{r.temporary ? "Temporária" : r.targetType === "cargo" ? "Herdada do cargo" : "Individual"}</MicroLabel>
                    <MetaLabel>v{r.version}</MetaLabel>
                  </div>
                  <p className="mt-2 text-sm font-medium tracking-tight">
                    {r.start} às {r.end} · {daysLabel(r.days)}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {r.areaIds.map((a) => (
                      <Tag key={a}>{lookups.areas[a]?.name ?? a}</Tag>
                    ))}
                  </div>
                  {r.validTo && <p className="mt-3 border-t border-border/60 pt-2 text-xs font-light text-muted-foreground">Válida até {fmt.dateTime(r.validTo)}</p>}
                </Card>
              ))}
            </Tray>
            <p className="mt-2 px-1 text-xs font-light text-muted-foreground">
              Áreas restritas sem regra:{" "}
              {areas
                .filter((a) => a.level === "restrito" && !applicable.some((r) => r.areaIds.includes(a.id)))
                .map((a) => a.name)
                .join(", ") || "nenhuma"}
            </p>
          </section>

          <section>
            <SectionTitle label="Histórico" title="Últimas passagens" />
            <Tray>
              <Card>
                {passages.length === 0 && <p className="p-4 text-sm text-muted-foreground">Sem passagens registradas.</p>}
                <ol>
                  {passages.map((p) => (
                    <li key={p.id} className="flex items-center gap-4 border-t border-border/60 px-4 py-3 first:border-t-0">
                      <span className={cn("size-2 rounded-full", p.result === "alerta" ? "bg-rose-400" : "bg-emerald-400")} aria-hidden />
                      <div className="flex-1">
                        <p className="text-[13px] font-medium">{lookups.areas[p.areaId]?.name}</p>
                        <p className="text-xs font-light text-muted-foreground">
                          {lookups.cameras[p.cameraId]?.code} · similaridade {p.similarity}% · QR {p.qrCode}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-[11px]">{fmt.dateTime(p.at)}</p>
                        <p className="font-mono text-[10px] text-muted-foreground">{relative(p.at, now)}</p>
                      </div>
                      <LevelLabel level={lookups.areas[p.areaId]?.level ?? "livre"} />
                    </li>
                  ))}
                </ol>
              </Card>
            </Tray>
          </section>
        </div>
      </div>
    </>
  );
}
