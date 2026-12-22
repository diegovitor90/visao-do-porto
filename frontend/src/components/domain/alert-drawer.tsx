"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, Radio, ShieldAlert, ThumbsDown, TriangleAlert, UserCheck, X } from "lucide-react";
import type { Alert } from "@/types/domain";
import type { Lookups } from "@/services/lookups";
import { alertsService, type AlertAction } from "@/services/monitoring.service";
import { useSession } from "@/components/shell/session-provider";
import { FacePlaceholder } from "@/components/ui/avatar";
import { SeverityLabel } from "@/components/ui/badges";
import { Button } from "@/components/ui/button";
import { FormMessage, Textarea } from "@/components/ui/form";
import { MetaLabel, MicroLabel } from "@/components/ui/typography";
import { ALERT_STATUS_LABEL, ALERT_TYPE_LABEL } from "@/lib/labels";
import { fieldErrors, noteSchema } from "@/lib/validation";
import { cn, fmt, relative } from "@/lib/utils";

export function AlertDrawer({
  alert,
  lookups,
  nowMs,
  onClose,
  onUpdate,
}: {
  alert: Alert;
  lookups: Lookups;
  nowMs: number;
  onClose: () => void;
  onUpdate: (a: Alert) => void;
}) {
  const { actor, can, session } = useSession();
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<AlertAction | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const canHandle = can("alerts:handle");

  const person = alert.personId ? lookups.people[alert.personId] : null;
  const qrOwner = alert.qrOwnerId ? lookups.people[alert.qrOwnerId] : null;
  const area = lookups.areas[alert.areaId];
  const camera = lookups.cameras[alert.cameraId];
  const elapsed = Math.round((nowMs - new Date(alert.at).getTime()) / 60_000);
  const late = alert.status !== "resolvido" && elapsed > alert.slaMinutes;
  const qrMatches = alert.qrOwnerId && alert.personId ? alert.qrOwnerId === alert.personId : null;

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function act(action: AlertAction) {
    setError(null);
    const needsNote = action === "falso_positivo" || action === "resolver" || action === "escalar";
    let text = note.trim();
    if (needsNote) {
      const parsed = noteSchema.safeParse({ text });
      if (!parsed.success) return setError(fieldErrors(parsed.error).text ?? "Nota obrigatória");
      text = parsed.data.text;
    }
    setBusy(action);
    try {
      const { status } = await alertsService.act(alert.id, action, text, actor);
      const label: Record<AlertAction, string> = {
        assumir: "Assumiu o alerta",
        confirmar: "Confirmou identidade e encerrou",
        acionar_agente: "Acionou agente de campo",
        falso_positivo: "Marcou falso positivo",
        escalar: "Escalou para o supervisor",
        resolver: "Resolveu",
      };
      onUpdate({
        ...alert,
        status,
        ownerId: alert.ownerId ?? actor.id,
        notes: [...alert.notes, { at: new Date().toISOString(), actorId: actor.id, text: text ? `${label[action]}: ${text}` : label[action] }],
      });
      setNote("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Falha ao registrar a ação.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="alert-title">
      <button aria-label="Fechar" tabIndex={-1} className="absolute inset-0 cursor-default bg-black/50 backdrop-blur-[2px]" onClick={onClose} />
      <aside className="animate-drawer relative flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-border/80 bg-background">
        <header
          className={cn(
            "sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border/80 px-6 py-4 backdrop-blur",
            alert.severity === "critico" ? "bg-rose-500/10" : alert.severity === "atencao" ? "bg-amber-400/[0.07]" : "bg-background/90",
          )}
        >
          <div>
            <div className="flex items-center gap-2">
              <SeverityLabel severity={alert.severity} />
              <MetaLabel>· {alert.id} · {ALERT_STATUS_LABEL[alert.status]}</MetaLabel>
            </div>
            <h2 id="alert-title" className="mt-1 text-xl font-[450] tracking-[-0.04em]">
              {ALERT_TYPE_LABEL[alert.type]} · {area?.name}
            </h2>
          </div>
          <button
            ref={closeRef}
            onClick={onClose}
            className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-4" />
            <span className="sr-only">Fechar detalhe (Esc)</span>
          </button>
        </header>

        <div className="flex flex-col gap-6 px-6 py-6">
          {alert.type !== "camera_offline" && (
            <section className="grid grid-cols-2 gap-3">
              <FacePlaceholder
                name={person?.name ?? "Desconhecido"}
                hue={person?.hue ?? 40}
                label={`Capturado · ${camera?.code ?? ""} · ${fmt.time(alert.at)}`}
              />
              <FacePlaceholder
                name={(person ?? qrOwner)?.name ?? "Sem cadastro"}
                hue={(person ?? qrOwner)?.hue ?? 0}
                label={person ? "Cadastro" : "Dono do QR"}
              />
            </section>
          )}

          <section className="flex flex-col gap-2">
            {alert.similarity !== null && (
              <div className="rounded-xl bg-muted px-4 py-3 shadow-soft-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[13px]">Similaridade facial</span>
                  <span className={cn("font-mono text-sm tabular-nums", alert.similarity >= 90 ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300")}>{alert.similarity}%</span>
                </div>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-foreground/10">
                  <div className={cn("h-full rounded-full", alert.similarity >= 90 ? "bg-emerald-400" : "bg-amber-400")} style={{ width: `${alert.similarity}%` }} />
                </div>
              </div>
            )}
            {alert.qrCode && (
              <div className={cn("flex items-center gap-3 rounded-xl px-4 py-3 shadow-soft-sm", qrMatches === false || !alert.personId ? "bg-amber-400/10" : "bg-muted")}>
                {qrMatches ? <Check className="size-4 text-emerald-700 dark:text-emerald-300" /> : <TriangleAlert className="size-4 text-amber-700 dark:text-amber-300" />}
                <p className="text-[13px]">
                  QR <span className="font-mono">{alert.qrCode}</span>{" "}
                  {qrMatches ? (
                    <>confere com {person?.name}</>
                  ) : (
                    <>
                      pertence a <strong className="font-medium">{qrOwner?.name ?? "não cadastrado"}</strong>, rosto não confere
                    </>
                  )}
                </p>
              </div>
            )}
            <div className="rounded-xl bg-rose-500/10 px-4 py-3 shadow-[0_0_0_1px_rgb(244_63_94/0.25)]">
              <MicroLabel className="text-rose-700 dark:text-rose-300">Regra violada</MicroLabel>
              <p className="mt-1 text-[13px] font-medium">{alert.ruleSummary}</p>
              {alert.allowedSummary && <p className="mt-0.5 text-xs font-light text-muted-foreground">{alert.allowedSummary}</p>}
            </div>
          </section>

          <section className="grid grid-cols-3 gap-2">
            {[
              ["Área", area?.name],
              ["Câmera", camera ? `${camera.code}` : "—"],
              ["Quando", `${fmt.time(alert.at)} · ${relative(alert.at, nowMs)}`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-muted px-3 py-2.5 shadow-soft-sm">
                <MetaLabel>{k}</MetaLabel>
                <p className="mt-0.5 truncate text-[13px]">{v}</p>
              </div>
            ))}
          </section>

          <section className="flex items-center justify-between rounded-xl bg-muted px-4 py-3 shadow-soft-sm">
            <div>
              <MetaLabel>Prazo de resposta (SLA)</MetaLabel>
              <p className={cn("mt-0.5 text-[13px]", late && "text-rose-700 dark:text-rose-300")}>
                {alert.status === "resolvido" ? "Encerrado" : late ? `Estourado há ${elapsed - alert.slaMinutes} min` : `${alert.slaMinutes - elapsed} min restantes`}
              </p>
            </div>
            <div className="text-right">
              <MetaLabel>Responsável</MetaLabel>
              <p className="mt-0.5 text-[13px]">{alert.ownerId ? lookups.users[alert.ownerId]?.name ?? "—" : "Sem dono"}</p>
            </div>
          </section>

          {person && (
            <Link href={`/pessoas/${person.id}`} className="text-[13px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
              Ver cadastro e histórico de {person.name}
            </Link>
          )}

          <section>
            <MicroLabel>Histórico do alerta</MicroLabel>
            <ol className="mt-2 flex flex-col gap-2 border-l border-border/80 pl-4">
              <li className="text-xs text-muted-foreground">
                <span className="font-mono">{fmt.time(alert.at)}</span> · gerado pelo sistema
              </li>
              {alert.notes.map((n, i) => (
                <li key={i} className="text-xs">
                  <span className="font-mono text-muted-foreground">{fmt.time(n.at)}</span> · {lookups.users[n.actorId]?.name ?? (n.actorId === actor.id ? session.name : "—")}: {n.text}
                </li>
              ))}
            </ol>
          </section>

          {alert.status !== "resolvido" && (
            <section className="flex flex-col gap-3">
              <label htmlFor="alert-note" className="px-1 text-[0.8125rem] font-medium">
                Nota <span className="font-normal text-muted-foreground">(obrigatória para falso positivo, escalar e resolver)</span>
              </label>
              <Textarea id="alert-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} disabled={!canHandle} placeholder="O que foi verificado?" />
              {error && <FormMessage tone="error">{error}</FormMessage>}
              {!canHandle && <FormMessage tone="info">Seu perfil pode ver alertas, mas não tratá-los.</FormMessage>}
              <div className="flex flex-wrap gap-2">
                {!alert.ownerId && (
                  <Button size="sm" variant="secondary" disabled={!canHandle || !!busy} onClick={() => act("assumir")} icon={<UserCheck className="size-3.5" />}>
                    Assumir
                  </Button>
                )}
                <Button size="sm" disabled={!canHandle || !!busy} onClick={() => act("confirmar")} icon={<Check className="size-3.5" />}>
                  Confirmar
                </Button>
                <Button size="sm" variant="danger" disabled={!canHandle || !!busy} onClick={() => act("acionar_agente")} icon={<Radio className="size-3.5" />}>
                  Acionar agente
                </Button>
                <Button size="sm" variant="secondary" disabled={!canHandle || !!busy} onClick={() => act("falso_positivo")} icon={<ThumbsDown className="size-3.5" />}>
                  Falso positivo
                </Button>
                <Button size="sm" variant="secondary" disabled={!canHandle || !!busy} onClick={() => act("escalar")} icon={<ShieldAlert className="size-3.5" />}>
                  Escalar
                </Button>
                {alert.status === "tratamento" && (
                  <Button size="sm" variant="secondary" disabled={!canHandle || !!busy} onClick={() => act("resolver")}>
                    Resolver
                  </Button>
                )}
              </div>
            </section>
          )}
        </div>
      </aside>
    </div>
  );
}
