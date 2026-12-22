"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import type { EpiItem, RemovalReason, RemovalReport } from "@/types/epi";
import type { Lookups } from "@/services/lookups";
import { removalReportsService } from "@/services/epi/epi.service";
import { useSession } from "@/components/shell/session-provider";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, FormMessage, Select, Textarea, ToggleChip } from "@/components/ui/form";
import { EPI_ITEMS, EPI_LABEL, REASON_LABEL } from "@/lib/epi-labels";
import { fieldErrors, removalReportSchema } from "@/lib/validation";

const REASONS = Object.keys(REASON_LABEL) as RemovalReason[];

/**
 * NR-6: registro do motivo de retirada/não uso do EPI.
 * O trabalhador pode registrar sem se identificar; o supervisor registra em nome dele.
 */
export function ReasonForm({
  lookups,
  incidentId = null,
  defaultItem,
  defaultPersonId = null,
  reportedBy = "supervisor",
  onDone,
  compact,
  selfOnly = false,
}: {
  lookups: Lookups;
  incidentId?: string | null;
  defaultItem?: EpiItem;
  defaultPersonId?: string | null;
  reportedBy?: RemovalReport["reportedBy"];
  onDone?: (r: RemovalReport) => void;
  compact?: boolean;
  /** O próprio trabalhador registra: sem lista de pessoas (não expõe o cadastro). */
  selfOnly?: boolean;
}) {
  const { actor } = useSession();
  const [item, setItem] = useState<EpiItem>(defaultItem ?? "capacete");
  const [reason, setReason] = useState<RemovalReason | null>(null);
  const [note, setNote] = useState("");
  const [by, setBy] = useState<RemovalReport["reportedBy"]>(reportedBy);
  const [anonymous, setAnonymous] = useState(!defaultPersonId);
  const [personId, setPersonId] = useState<string | null>(defaultPersonId);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<RemovalReport | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!reason) return setErrors({ reason: "Escolha um motivo" });
    const parsed = removalReportSchema.safeParse({ item, reason, note: note || undefined, anonymous, personId: anonymous ? null : personId });
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setBusy(true);
    try {
      const r = await removalReportsService.create(
        { incidentId, personId: parsed.data.personId, anonymous, item, reason, note: parsed.data.note ?? null, reportedBy: by },
        actor,
      );
      setDone(r);
      onDone?.(r);
    } catch (err) {
      setErrors({ _: err instanceof Error ? err.message : "Falha ao registrar." });
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <FormMessage tone="ok">
        Motivo registrado ({REASON_LABEL[done.reason]}, {EPI_LABEL[done.item].toLowerCase()}){done.anonymous ? " sem identificação" : ""}. O SESMT recebe para avaliar o EPI.
      </FormMessage>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <Field label="EPI" htmlFor="rf-item">
        <Select id="rf-item" value={item} onChange={(e) => setItem(e.target.value as EpiItem)} className={compact ? "h-11" : undefined}>
          {EPI_ITEMS.map((i) => (
            <option key={i} value={i}>{EPI_LABEL[i]}</option>
          ))}
        </Select>
      </Field>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1.5 px-1 text-[0.8125rem] font-medium">Motivo</legend>
        <div className="flex flex-wrap gap-1.5">
          {REASONS.map((r) => (
            <ToggleChip key={r} pressed={reason === r} onToggle={() => setReason(r)}>
              {REASON_LABEL[r]}
            </ToggleChip>
          ))}
        </div>
        {errors.reason && <p role="alert" className="px-1 text-xs text-rose-700 dark:text-rose-400">{errors.reason}</p>}
      </fieldset>

      <Field label="Detalhe" htmlFor="rf-note" hint={reason === "outro" ? "Obrigatório para 'Outro'" : "Opcional"} error={errors.note}>
        <Textarea id="rf-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} placeholder="Ex.: só tem tamanho G no almoxarifado" invalid={!!errors.note} />
      </Field>

      <div className="flex flex-col gap-2 rounded-2xl bg-muted px-4 py-3 shadow-soft-sm">
        <div className={selfOnly ? "hidden" : "flex flex-wrap gap-1.5"}>
          <ToggleChip pressed={by === "trabalhador"} onToggle={() => setBy("trabalhador")}>Trabalhador informou</ToggleChip>
          <ToggleChip pressed={by === "supervisor"} onToggle={() => setBy("supervisor")}>Supervisor registrou</ToggleChip>
        </div>
        <Checkbox label="Registrar sem identificar o trabalhador" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} />
        {!anonymous && selfOnly && <p className="px-1 text-[13px] text-muted-foreground">Registrado no seu nome ({defaultPersonId}).</p>}
        {!anonymous && !selfOnly && (
          <Field label="Trabalhador" htmlFor="rf-person" error={errors.personId}>
            <Select id="rf-person" value={personId ?? ""} onChange={(e) => setPersonId(e.target.value || null)} invalid={!!errors.personId}>
              <option value="">Escolha…</option>
              {Object.values(lookups.people).map((p) => (
                <option key={p.id} value={p.id}>{p.name} · {p.matricula}</option>
              ))}
            </Select>
          </Field>
        )}
      </div>

      {errors._ && <FormMessage tone="error">{errors._}</FormMessage>}
      <Button type="submit" size={compact ? "lg" : "md"} disabled={busy} className={compact ? "w-full" : "self-start"}>
        {busy ? "Registrando…" : "Registrar motivo"}
      </Button>
      <p className="px-1 text-[11px] leading-snug text-muted-foreground">
        NR-6: o trabalhador deve comunicar quando o EPI fica impróprio para uso. O registro vai para o SESMT avaliar e trocar o EPI.
      </p>
    </form>
  );
}
