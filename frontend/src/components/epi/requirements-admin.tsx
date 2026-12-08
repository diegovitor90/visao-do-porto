"use client";

import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { EpiItem, EpiRequirement } from "@/types/epi";
import type { Lookups } from "@/services/lookups";
import { epiRequirementsService } from "@/services/epi/epi.service";
import { useSession } from "@/components/shell/session-provider";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input, Select, ToggleChip } from "@/components/ui/form";
import { Empty } from "@/components/ui/kpi";
import { Card, Tray } from "@/components/ui/surface";
import { MetaLabel, MicroLabel } from "@/components/ui/typography";
import { EPI_ITEMS, EPI_LABEL } from "@/lib/epi-labels";
import { epiRequirementSchema, fieldErrors } from "@/lib/validation";
import { cn, fmt } from "@/lib/utils";
import { placeLabel } from "@/services/epi/mappers";

type Draft = { id?: string; version?: number; areaId: string; operation: string; jobRoleId: string; items: EpiItem[]; note: string };
const EMPTY: Draft = { areaId: "", operation: "", jobRoleId: "", items: ["capacete", "colete", "botina"], note: "" };

/** Item 4: o que cada área/operação/função exige. O motor de regras do EPI Vision lê isto. */
export function RequirementsAdmin({ initial, lookups }: { initial: EpiRequirement[]; lookups: Lookups }) {
  const { actor, can } = useSession();
  const canEdit = can("epi:rules");
  const [list, setList] = useState(initial);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const byArea = useMemo(() => {
    const m = new Map<string, EpiRequirement[]>();
    for (const r of list) m.set(r.areaId, [...(m.get(r.areaId) ?? []), r]);
    return [...m.entries()].sort((a, b) => (lookups.areas[a[0]]?.name ?? "").localeCompare(lookups.areas[b[0]]?.name ?? ""));
  }, [list, lookups]);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!draft) return;
    const parsed = epiRequirementSchema.safeParse({
      areaId: draft.areaId,
      operation: draft.operation.trim() || null,
      jobRoleId: draft.jobRoleId || null,
      items: draft.items,
      note: draft.note.trim() || null,
    });
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setBusy(true);
    try {
      const saved = await epiRequirementsService.save({ ...parsed.data, id: draft.id, version: draft.version }, actor);
      setList((l) => (draft.id ? l.map((x) => (x.id === draft.id ? saved : x)) : [saved, ...l]));
      setMsg(`Requisito salvo (versão ${saved.version}). O EPI Vision passa a usar na próxima verificação.`);
      setDraft(null);
    } catch (err) {
      setErrors({ _: err instanceof Error ? err.message : "Falha ao salvar." });
    } finally {
      setBusy(false);
    }
  }

  async function remove(r: EpiRequirement) {
    setBusy(true);
    try {
      await epiRequirementsService.remove(r.id, actor);
      setList((l) => l.filter((x) => x.id !== r.id));
      setMsg("Requisito removido.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_380px]">
      <div className="flex flex-col gap-3">
        {msg && <FormMessage tone="ok">{msg}</FormMessage>}
        {byArea.length === 0 && <Empty title="Nenhum requisito">Cadastre o que cada área exige.</Empty>}
        {byArea.map(([areaId, reqs]) => (
          <Tray key={areaId}>
            <div className="px-3 pt-2 pb-1">
              <MicroLabel>{lookups.areas[areaId]?.code}</MicroLabel>
              <h3 className="text-[15px] font-medium tracking-tight">{placeLabel(areaId, lookups.areas[areaId]?.name)}</h3>
            </div>
            <div className="flex flex-col gap-1.5">
              {reqs.map((r) => (
                <Card key={r.id} className="flex-row items-start gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium">
                      {r.operation ?? "Qualquer operação"} · {r.jobRoleId ? lookups.roles[r.jobRoleId]?.name : "qualquer função"}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {r.items.map((i) => (
                        <span key={i} className="rounded-full bg-background px-2 py-0.5 text-[12px] shadow-soft-sm">{EPI_LABEL[i]}</span>
                      ))}
                    </div>
                    {r.note && <p className="mt-2 text-xs text-muted-foreground">{r.note}</p>}
                    <MetaLabel className="mt-2 block">v{r.version} · {fmt.date(r.updatedAt)} · {lookups.users[r.updatedById]?.name ?? "—"}</MetaLabel>
                  </div>
                  {canEdit && (
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" aria-label="Editar" icon={<Pencil className="size-3.5" />} onClick={() => { setMsg(null); setDraft({ id: r.id, version: r.version, areaId: r.areaId, operation: r.operation ?? "", jobRoleId: r.jobRoleId ?? "", items: r.items, note: r.note ?? "" }); }}>
                        <span className="sr-only">Editar</span>
                      </Button>
                      <Button size="sm" variant="ghost" aria-label="Remover" disabled={busy} icon={<Trash2 className="size-3.5" />} onClick={() => remove(r)}>
                        <span className="sr-only">Remover</span>
                      </Button>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </Tray>
        ))}
      </div>

      <div className="self-start xl:sticky xl:top-20">
        {!canEdit && <FormMessage tone="info">Seu perfil só consulta os requisitos.</FormMessage>}
        {canEdit && !draft && (
          <Button icon={<Plus className="size-4" />} onClick={() => { setMsg(null); setDraft({ ...EMPTY }); }}>
            Novo requisito
          </Button>
        )}
        {canEdit && draft && (
          <Tray>
            <Card className="p-5">
              <form onSubmit={save} className="flex flex-col gap-4" noValidate>
                <h3 className="text-[15px] font-medium">{draft.id ? "Editar requisito" : "Novo requisito"}</h3>
                <Field label="Área" htmlFor="rq-area" error={errors.areaId}>
                  <Select id="rq-area" value={draft.areaId} onChange={(e) => setDraft({ ...draft, areaId: e.target.value })} invalid={!!errors.areaId}>
                    <option value="">Escolha…</option>
                    {Object.values(lookups.areas).map((a) => (
                      <option key={a.id} value={a.id}>{a.name}</option>
                    ))}
                  </Select>
                </Field>
                <Field label="Operação" htmlFor="rq-op" hint="Vazio = qualquer operação" error={errors.operation}>
                  <Input id="rq-op" value={draft.operation} maxLength={60} placeholder="Ex.: Conexão de mangote" onChange={(e) => setDraft({ ...draft, operation: e.target.value })} />
                </Field>
                <Field label="Função" htmlFor="rq-role" hint="Vazio = qualquer função">
                  <Select id="rq-role" value={draft.jobRoleId} onChange={(e) => setDraft({ ...draft, jobRoleId: e.target.value })}>
                    <option value="">Qualquer função</option>
                    {Object.values(lookups.roles).map((r) => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </Select>
                </Field>
                <fieldset>
                  <legend className="mb-2 px-1 text-[0.8125rem] font-medium">EPIs exigidos</legend>
                  <div className="flex flex-wrap gap-1.5">
                    {EPI_ITEMS.map((i) => (
                      <ToggleChip key={i} pressed={draft.items.includes(i)} onToggle={() => setDraft({ ...draft, items: draft.items.includes(i) ? draft.items.filter((x) => x !== i) : [...draft.items, i] })}>
                        {EPI_LABEL[i]}
                      </ToggleChip>
                    ))}
                  </div>
                  {errors.items && <p role="alert" className="mt-1 px-1 text-xs text-rose-700 dark:text-rose-400">{errors.items}</p>}
                </fieldset>
                <Field label="Observação" htmlFor="rq-note" hint="Opcional">
                  <Input id="rq-note" value={draft.note} maxLength={200} onChange={(e) => setDraft({ ...draft, note: e.target.value })} />
                </Field>
                {errors._ && <FormMessage tone="error">{errors._}</FormMessage>}
                <div className={cn("flex gap-2")}>
                  <Button type="submit" disabled={busy}>{busy ? "Salvando…" : "Salvar"}</Button>
                  <Button type="button" variant="ghost" onClick={() => { setDraft(null); setErrors({}); }}>Cancelar</Button>
                </div>
              </form>
            </Card>
          </Tray>
        )}
      </div>
    </div>
  );
}
