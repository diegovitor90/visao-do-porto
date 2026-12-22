"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import type { Training } from "@/types/domain";
import { trainingsService, trainingSituation, type TrainingStatus } from "@/services/trainings.service";
import { useSession } from "@/components/shell/session-provider";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, FormMessage, Input } from "@/components/ui/form";
import { Card } from "@/components/ui/surface";
import { MetaLabel } from "@/components/ui/typography";
import { cn, fmt } from "@/lib/utils";

const SIT = {
  valida: { label: "Válida", tone: "text-emerald-700 dark:text-emerald-400" },
  vencida: { label: "Vencida", tone: "text-rose-700 dark:text-rose-400" },
  nao_verificada: { label: "Não verificada", tone: "text-amber-700 dark:text-amber-400" },
  ausente: { label: "Ausente", tone: "text-muted-foreground" },
} as const;

/** Capacitações do trabalhador (Spring Boot). A validade entra na decisão de acesso futuramente. */
export function TrainingsPanel({ personId, initial }: { personId: string; initial: Training[] }) {
  const { actor, can } = useSession();
  const [list, setList] = useState(initial);
  const [open, setOpen] = useState(false);
    // Situação por código (NR-35, NR-10...) vinda do Spring.
  const [sit, setSit] = useState<Record<string, TrainingStatus>>({});

  useEffect(() => {
    let ativo = true;
    for (const code of new Set(initial.map((t) => t.code))) {
      trainingsService
        .situation(personId, code)
        .then((r) => { if (ativo) setSit((m) => ({ ...m, [code]: r.status })); })
        .catch(() => {}); // Se o Spring falhar, a tela usa o cálculo local.
    }
    return () => { ativo = false; };
  }, [personId, initial]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const code = String(fd.get("code") ?? "").trim().toUpperCase();
    const name = String(fd.get("name") ?? "").trim();
    const doneOn = String(fd.get("doneOn") ?? "");
    const validUntil = String(fd.get("validUntil") ?? "");
    const source = String(fd.get("source") ?? "").trim();
    if (!/^[A-Z0-9_-]{1,64}$/.test(code)) return setError("Código só com letras, números, - ou _ (ex.: NR-35).");
    if (!name || !doneOn || !validUntil || !source) return setError("Preencha todos os campos.");
    if (validUntil < doneOn) return setError("A validade não pode ser antes da realização.");
    setError(null);
    setBusy(true);
    try {
      const verified = fd.get("verified") === "on";
      const t = await trainingsService.create(personId, { code, name, doneOn, validUntil, source, verified, verifiedBy: verified ? actor.id : null }, actor);
      setList((l) => [t, ...l]);
      trainingsService.situation(personId, t.code).then((r) => setSit((m) => ({ ...m, [t.code]: r.status }))).catch(() => {});
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao salvar.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="gap-3 p-4">
      {list.length === 0 && <p className="text-[13px] text-muted-foreground">Nenhuma capacitação registrada.</p>}
      <ul className="flex flex-col gap-1.5">
        {list.map((t) => {
          const s = SIT[trainingSituation(t)];
          return (
            <li key={t.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-background px-3 py-2.5 shadow-soft-sm">
              <span className="font-mono text-[12px]">{t.code}</span>
              <span className="min-w-0 flex-1 truncate text-[13px]">{t.name}</span>
              <MetaLabel>até {fmt.date(t.validUntil + "T12:00:00Z")}</MetaLabel>
              <span className={cn("font-pixel text-[10px] tracking-wider uppercase", s.tone)}>{s.label}</span>
            </li>
          );
        })}
      </ul>
      {can("people:edit") &&
        (open ? (
          <form onSubmit={submit} className="mt-2 grid gap-3 sm:grid-cols-2" noValidate>
            <Field label="Código" htmlFor="tr-code"><Input id="tr-code" name="code" placeholder="NR-35" maxLength={64} /></Field>
            <Field label="Nome" htmlFor="tr-name"><Input id="tr-name" name="name" placeholder="Trabalho em altura" maxLength={150} /></Field>
            <Field label="Realizada em" htmlFor="tr-done"><Input id="tr-done" name="doneOn" type="date" /></Field>
            <Field label="Válida até" htmlFor="tr-valid"><Input id="tr-valid" name="validUntil" type="date" /></Field>
            <Field label="Fonte" htmlFor="tr-src" className="sm:col-span-2"><Input id="tr-src" name="source" placeholder="Certificado do SESMT" maxLength={200} /></Field>
            <Checkbox name="verified" label="Documento conferido" className="sm:col-span-2" />
            {error && <div className="sm:col-span-2"><FormMessage tone="error">{error}</FormMessage></div>}
            <div className="flex gap-2 sm:col-span-2">
              <Button type="submit" size="sm" disabled={busy}>{busy ? "Salvando…" : "Salvar"}</Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
            </div>
          </form>
        ) : (
          <Button size="sm" variant="secondary" className="self-start" icon={<Plus className="size-3.5" />} onClick={() => setOpen(true)}>
            Registrar capacitação
          </Button>
        ))}
    </Card>
  );
}
