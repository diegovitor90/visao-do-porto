"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronRight, Hand, MessageSquareWarning, Radar, ThumbsDown, UserCheck, X } from "lucide-react";
import type { EpiIncident, EpiRequirement, IncidentStatus } from "@/types/epi";
import type { Lookups } from "@/services/lookups";
import { epiIncidentsService, type IncidentAction } from "@/services/epi/epi.service";
import { useSession } from "@/components/shell/session-provider";
import { FacePlaceholder } from "@/components/ui/avatar";
import { SeverityDot, SeverityLabel } from "@/components/ui/badges";
import { Button } from "@/components/ui/button";
import { FormMessage, Select, Textarea } from "@/components/ui/form";
import { Empty } from "@/components/ui/kpi";
import { Tray } from "@/components/ui/surface";
import { Segmented } from "@/components/ui/tabs";
import { MetaLabel, MicroLabel } from "@/components/ui/typography";
import { EPI_LABEL } from "@/lib/epi-labels";
import { fieldErrors, noteSchema } from "@/lib/validation";
import { cn, fmt, relative } from "@/lib/utils";
import { EpiCheckList, missingSummary } from "./epi-ui";
import { ReasonForm } from "./reason-form";

const ORDER = { critico: 0, atencao: 1, info: 2 } as const;
const KIND_LABEL = { epi: "EPI", rastreador: "Câmera x rastreador" } as const;

export function IncidentsBoard({
  initial,
  requirements,
  lookups,
  nowMs,
  blurFaces,
}: {
  initial: EpiIncident[];
  requirements: EpiRequirement[];
  lookups: Lookups;
  nowMs: number;
  blurFaces: boolean;
}) {
  const [list, setList] = useState(initial);
  const [tab, setTab] = useState<IncidentStatus>("aberto");
  const [kind, setKind] = useState<"todos" | EpiIncident["kind"]>("todos");
  const [area, setArea] = useState("todas");
  const [sel, setSel] = useState<string | null>(null);

  const counts = useMemo(
    () => ({
      aberto: list.filter((i) => i.status === "aberto").length,
      tratamento: list.filter((i) => i.status === "tratamento").length,
      resolvido: list.filter((i) => i.status === "resolvido").length,
    }),
    [list],
  );
  const rows = list
    .filter((i) => i.status === tab && (kind === "todos" || i.kind === kind) && (area === "todas" || i.areaId === area))
    .sort((a, b) => ORDER[a.severity] - ORDER[b.severity] || b.lastAt.localeCompare(a.lastAt));
  const current = list.find((i) => i.id === sel) ?? null;
  const areasWithIncidents = [...new Set(list.map((i) => i.areaId))];

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Segmented
          label="Status"
          value={tab}
          onChange={setTab}
          options={[
            { value: "aberto", label: `Abertos (${counts.aberto})` },
            { value: "tratamento", label: `Em tratamento (${counts.tratamento})` },
            { value: "resolvido", label: `Resolvidos (${counts.resolvido})` },
          ]}
        />
        <div className="ml-auto flex flex-wrap gap-2">
          <label className="sr-only" htmlFor="f-kind">Tipo</label>
          <Select id="f-kind" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)} className="w-48">
            <option value="todos">Todos os tipos</option>
            <option value="epi">EPI</option>
            <option value="rastreador">Câmera x rastreador</option>
          </Select>
          <label className="sr-only" htmlFor="f-area">Área</label>
          <Select id="f-area" value={area} onChange={(e) => setArea(e.target.value)} className="w-44">
            <option value="todas">Todas as áreas</option>
            {areasWithIncidents.map((id) => (
              <option key={id} value={id}>{lookups.areas[id]?.name ?? id}</option>
            ))}
          </Select>
        </div>
      </div>

      <Tray>
        <div className="corner-squircle overflow-hidden rounded-2xl bg-muted shadow-soft">
          <div className="hidden grid-cols-[110px_1.4fr_1fr_1fr_90px_90px_24px] gap-3 border-b border-border/80 px-4 py-2.5 md:grid">
            {["Severidade", "O que falta", "Pessoa", "Área", "Ocorrências", "Última", ""].map((h) => (
              <span key={h} className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">{h}</span>
            ))}
          </div>
          {rows.length === 0 && <Empty title="Nada por aqui">Nenhuma ocorrência com esses filtros.</Empty>}
          <ul>
            {rows.map((i) => (
              <li key={i.id} className="border-t border-border/60 first:border-t-0">
                <button
                  onClick={() => setSel(i.id)}
                  className={cn(
                    "grid w-full grid-cols-1 gap-1 px-4 py-3 text-left outline-none transition-colors duration-150 hover:bg-foreground/[0.03] focus-visible:bg-foreground/[0.04] md:grid-cols-[110px_1.4fr_1fr_1fr_90px_90px_24px] md:items-center md:gap-3",
                    i.severity === "critico" && i.status !== "resolvido" && "bg-rose-500/[0.06]",
                  )}
                >
                  <span className="flex items-center gap-2">
                    <SeverityDot severity={i.severity} pulse={i.severity === "critico" && i.status === "aberto"} />
                    <SeverityLabel severity={i.severity} />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-medium">{i.kind === "rastreador" && i.checks.length === 0 ? "Rastreador sem sinal" : missingSummary(i.checks)}</span>
                    <MetaLabel>{KIND_LABEL[i.kind]}{i.cameraIds.length > 1 ? ` · ${i.cameraIds.length} câmeras` : ""}</MetaLabel>
                  </span>
                  <span className="truncate text-[13px]">
                    {i.personId ? (lookups.people[i.personId]?.name ?? i.personId) : <span className="text-muted-foreground">Anônimo</span>}
                  </span>
                  <span className="truncate text-[13px] text-muted-foreground">{lookups.areas[i.areaId]?.name}</span>
                  <span className="font-mono text-xs tabular-nums">{i.occurrences}×</span>
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">{relative(i.lastAt, nowMs)}</span>
                  <ChevronRight className="hidden size-4 text-muted-foreground md:block" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </Tray>
      <p className="mt-3 px-1 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
        Detecções repetidas da mesma pessoa e área entram na mesma ocorrência (sem duplicar)
      </p>

      {current && (
        <IncidentDrawer
          incident={current}
          requirement={requirements.find((r) => r.id === current.requirementId) ?? null}
          lookups={lookups}
          nowMs={nowMs}
          blurFaces={blurFaces}
          onClose={() => setSel(null)}
          onUpdate={(u) => setList((l) => l.map((x) => (x.id === u.id ? u : x)))}
        />
      )}
    </>
  );
}

function IncidentDrawer({
  incident: inc,
  requirement,
  lookups,
  nowMs,
  blurFaces,
  onClose,
  onUpdate,
}: {
  incident: EpiIncident;
  requirement: EpiRequirement | null;
  lookups: Lookups;
  nowMs: number;
  blurFaces: boolean;
  onClose: () => void;
  onUpdate: (i: EpiIncident) => void;
}) {
  const { actor, can, session } = useSession();
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<IncidentAction | null>(null);
  const [reasonOpen, setReasonOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const canHandle = can("epi:handle");
  const person = inc.personId ? lookups.people[inc.personId] : null;
  const area = lookups.areas[inc.areaId];
  const firstMissing = inc.checks.find((c) => c.state === "ausente" || c.state === "uso_incorreto")?.item;
  const onlyNotVisible = inc.checks.length > 0 && inc.checks.every((c) => c.state === "ok" || c.state === "nao_visivel");

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function act(action: IncidentAction) {
    setError(null);
    let text = note.trim();
    if (action === "falso_positivo" || action === "resolver") {
      const parsed = noteSchema.safeParse({ text });
      if (!parsed.success) return setError(fieldErrors(parsed.error).text ?? "Nota obrigatória");
      text = parsed.data.text;
    }
    setBusy(action);
    try {
      const { status } = await epiIncidentsService.act(inc.id, action, text, actor);
      const label: Record<IncidentAction, string> = { assumir: "Assumiu", orientar: "Orientou no local", falso_positivo: "Falso positivo", resolver: "Resolveu" };
      onUpdate({
        ...inc,
        status,
        ownerId: inc.ownerId ?? actor.id,
        notes: [...inc.notes, { at: new Date().toISOString(), actorId: actor.id, text: text ? `${label[action]}: ${text}` : label[action] }],
      });
      setNote("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Falha ao registrar.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="inc-title">
      <button aria-label="Fechar" tabIndex={-1} className="absolute inset-0 cursor-default bg-black/50 backdrop-blur-[2px]" onClick={onClose} />
      <aside className="animate-drawer relative flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-border/80 bg-background">
        <header className={cn("sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border/80 px-6 py-4 backdrop-blur", inc.severity === "critico" ? "bg-rose-500/10" : inc.severity === "atencao" ? "bg-amber-400/[0.07]" : "bg-background/90")}>
          <div>
            <div className="flex items-center gap-2">
              <SeverityLabel severity={inc.severity} />
              <MetaLabel>· {inc.id} · {KIND_LABEL[inc.kind]}</MetaLabel>
            </div>
            <h2 id="inc-title" className="mt-1 text-xl font-[450] tracking-[-0.04em]">{area?.name}{inc.operation ? ` · ${inc.operation}` : ""}</h2>
          </div>
          <button ref={closeRef} onClick={onClose} className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
            <X className="size-4" />
            <span className="sr-only">Fechar (Esc)</span>
          </button>
        </header>

        <div className="flex flex-col gap-6 px-6 py-6">
          <section className="grid grid-cols-2 gap-3">
            <FacePlaceholder name={person?.name ?? "Anônimo"} hue={person?.hue ?? 210} label={`Evidência · ${fmt.time(inc.lastAt)}`} blurred={blurFaces} />
            <div className="flex flex-col gap-2">
              {[
                ["Ocorrências agrupadas", `${inc.occurrences}× desde ${fmt.time(inc.firstAt)}`],
                ["Câmeras (fusão)", inc.cameraIds.length ? inc.cameraIds.map((c) => lookups.cameras[c]?.code ?? c).join(", ") : "Só rastreador"],
                ["Última detecção", relative(inc.lastAt, nowMs)],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-muted px-3 py-2.5 shadow-soft-sm">
                  <MetaLabel>{k}</MetaLabel>
                  <p className="mt-0.5 text-[13px]">{v}</p>
                </div>
              ))}
            </div>
          </section>

          {inc.anonymized && (
            <FormMessage tone="info">Pessoa não identificada: modo anônimo ativo e o caso ainda não é grave e persistente o bastante para identificar.</FormMessage>
          )}

          <section>
            <MicroLabel>Leitura dos EPIs</MicroLabel>
            <div className="mt-2"><EpiCheckList checks={inc.checks} /></div>
            {onlyNotVisible && (
              <p className="mt-2 px-1 text-xs text-amber-700 dark:text-amber-300">Só há itens "não visíveis": confirme no local antes de tratar como falta de EPI.</p>
            )}
          </section>

          {inc.trackerNote && (
            <section className="flex gap-3 rounded-xl bg-amber-400/10 px-4 py-3 shadow-[0_0_0_1px_rgb(251_191_36/0.3)]">
              <Radar className="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-300" />
              <div>
                <MicroLabel className="text-amber-700 dark:text-amber-300">Câmera x rastreador</MicroLabel>
                <p className="mt-1 text-[13px]">{inc.trackerNote}</p>
                <Link href="/epi/rastreadores" className="mt-1 inline-block text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">Ver no mapa</Link>
              </div>
            </section>
          )}

          {requirement && (
            <section className="rounded-xl bg-muted px-4 py-3 shadow-soft-sm">
              <MicroLabel>Requisito aplicado · v{requirement.version}</MicroLabel>
              <p className="mt-1 text-[13px]">{requirement.items.map((i) => EPI_LABEL[i]).join(", ")}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {area?.name}
                {requirement.operation ? ` · ${requirement.operation}` : ""}
                {requirement.jobRoleId ? ` · ${lookups.roles[requirement.jobRoleId]?.name}` : ""}
              </p>
            </section>
          )}

          <section>
            <MicroLabel>Histórico</MicroLabel>
            <ol className="mt-2 flex flex-col gap-2 border-l border-border/80 pl-4">
              <li className="text-xs text-muted-foreground"><span className="font-mono">{fmt.time(inc.firstAt)}</span> · primeira detecção</li>
              {inc.notes.map((n, k) => (
                <li key={k} className="text-xs">
                  <span className="font-mono text-muted-foreground">{fmt.time(n.at)}</span> · {n.actorId === "sistema" ? "Sistema" : lookups.users[n.actorId]?.name ?? (n.actorId === actor.id ? session.name : n.actorId)}: {n.text}
                </li>
              ))}
            </ol>
          </section>

          {can("epi:reason") && (
            <section className="rounded-2xl bg-muted/60 p-4 shadow-soft-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <MicroLabel>NR-6</MicroLabel>
                  <p className="mt-0.5 text-[13px] font-medium">Por que o EPI foi retirado?</p>
                </div>
                {!reasonOpen && (
                  <Button size="sm" variant="secondary" icon={<MessageSquareWarning className="size-3.5" />} onClick={() => setReasonOpen(true)}>
                    Registrar motivo
                  </Button>
                )}
              </div>
              {reasonOpen && (
                <div className="mt-4">
                  <ReasonForm lookups={lookups} incidentId={inc.id} defaultItem={firstMissing} defaultPersonId={inc.personId} />
                </div>
              )}
            </section>
          )}

          {inc.status !== "resolvido" && (
            <section className="flex flex-col gap-3">
              <label htmlFor="inc-note" className="px-1 text-[0.8125rem] font-medium">
                Nota <span className="font-normal text-muted-foreground">(obrigatória para falso positivo e resolver)</span>
              </label>
              <Textarea id="inc-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} disabled={!canHandle} placeholder="O que foi verificado no local?" />
              {error && <FormMessage tone="error">{error}</FormMessage>}
              {!canHandle && <FormMessage tone="info">Seu perfil pode ver, mas não tratar ocorrências de EPI.</FormMessage>}
              <div className="flex flex-wrap gap-2">
                {!inc.ownerId && (
                  <Button size="sm" variant="secondary" disabled={!canHandle || !!busy} onClick={() => act("assumir")} icon={<UserCheck className="size-3.5" />}>Assumir</Button>
                )}
                <Button size="sm" disabled={!canHandle || !!busy} onClick={() => act("orientar")} icon={<Hand className="size-3.5" />}>Orientado no local</Button>
                <Button size="sm" variant="secondary" disabled={!canHandle || !!busy} onClick={() => act("falso_positivo")} icon={<ThumbsDown className="size-3.5" />}>Falso positivo</Button>
                {inc.status === "tratamento" && (
                  <Button size="sm" variant="secondary" disabled={!canHandle || !!busy} onClick={() => act("resolver")} icon={<Check className="size-3.5" />}>Resolver</Button>
                )}
              </div>
            </section>
          )}
        </div>
      </aside>
    </div>
  );
}
