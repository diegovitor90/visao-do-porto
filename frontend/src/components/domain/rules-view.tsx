"use client";

import { useMemo, useState } from "react";
import { Plus, TriangleAlert, X } from "lucide-react";
import type { AccessRule, Area, JobRole, Person, Weekday } from "@/types/domain";
import type { Lookups } from "@/services/lookups";
import { findConflicts, rulesService } from "@/services/rules.service";
import { useSession } from "@/components/shell/session-provider";
import { Button } from "@/components/ui/button";
import { LevelLabel, Tag } from "@/components/ui/badges";
import { Checkbox, Field, FormMessage, Input, Select, ToggleChip } from "@/components/ui/form";
import { Card, Tray } from "@/components/ui/surface";
import { Segmented } from "@/components/ui/tabs";
import { MetaLabel, MicroLabel, SectionTitle } from "@/components/ui/typography";
import { fieldErrors, ruleSchema, type FieldErrors } from "@/lib/validation";
import { cn, daysLabel, fmt, WEEKDAYS_SHORT } from "@/lib/utils";

export function RulesView({
  initial,
  roles,
  areas,
  people,
  lookups,
}: {
  initial: AccessRule[];
  roles: JobRole[];
  areas: Area[];
  people: Person[];
  lookups: Lookups;
}) {
  const { can } = useSession();
  const [rules, setRules] = useState(initial);
  const [view, setView] = useState<"cargo" | "pessoa">("cargo");
  const [open, setOpen] = useState(false);

  const roleOf = (pid: string) => people.find((p) => p.id === pid)?.jobRoleId;
  const conflicts = useMemo(() => findConflicts(rules, roleOf), [rules]); // eslint-disable-line react-hooks/exhaustive-deps
  const personRules = rules.filter((r) => r.targetType === "pessoa");
  const history = [...rules].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 6);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Segmented
          label="Visão"
          value={view}
          onChange={setView}
          options={[
            { value: "cargo", label: "Matriz por cargo" },
            { value: "pessoa", label: `Individuais e temporárias (${personRules.length})` },
          ]}
        />
        {can("rules:edit") && (
          <Button className="ml-auto" icon={<Plus className="size-4" />} onClick={() => setOpen(true)}>
            Nova regra
          </Button>
        )}
      </div>

      {conflicts.length > 0 && (
        <div className="mb-4 flex items-start gap-3 rounded-2xl bg-amber-400/[0.08] p-4 shadow-[0_0_0_1px_rgb(251_191_36/0.25)]">
          <TriangleAlert className="mt-0.5 size-4 text-amber-700 dark:text-amber-300" />
          <div>
            <p className="text-sm font-medium">{conflicts.length} conflito{conflicts.length > 1 ? "s" : ""} detectado{conflicts.length > 1 ? "s" : ""}</p>
            <ul className="mt-1 flex flex-col gap-0.5">
              {conflicts.map((c, i) => (
                <li key={i} className="text-xs font-light text-muted-foreground">
                  {lookups.areas[c.areaId]?.name}: {c.reason}
                  {c.b.targetType === "pessoa" && ` (${lookups.people[c.b.targetId]?.name})`}. Vale a regra mais restritiva até revisão.
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {view === "cargo" ? (
        <Tray>
          <div className="corner-squircle overflow-x-auto rounded-2xl bg-muted shadow-soft">
            <table className="w-full min-w-[900px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border/80">
                  <th className="sticky left-0 bg-muted px-4 py-3"><MetaLabel>Cargo \ Área</MetaLabel></th>
                  {areas.map((a) => (
                    <th key={a.id} className="px-2 py-3 text-center">
                      <span className="block font-mono text-[10px] tracking-wider text-muted-foreground uppercase">{a.code}</span>
                      <LevelLabel level={a.level} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {roles.map((role) => {
                  const r = rules.find((x) => x.targetType === "cargo" && x.targetId === role.id);
                  return (
                    <tr key={role.id} className="border-t border-border/60">
                      <th scope="row" className="sticky left-0 bg-muted px-4 py-3 text-left">
                        <span className="block text-[13px] font-medium">{role.name}</span>
                        <span className="font-mono text-[10px] text-muted-foreground">{r ? `${daysLabel(r.days)} · v${r.version}` : "sem regra"}</span>
                      </th>
                      {areas.map((a) => {
                        const ok = r?.areaIds.includes(a.id);
                        return (
                          <td key={a.id} className="px-1.5 py-2 text-center">
                            <span
                              className={cn(
                                "inline-flex h-7 min-w-16 items-center justify-center rounded-md px-1.5 font-mono text-[11px]",
                                ok ? "bg-emerald-400/12 text-emerald-700 dark:text-emerald-200" : a.level === "restrito" ? "bg-rose-500/10 text-rose-700 dark:text-rose-300/80" : "text-muted-foreground/50",
                              )}
                              title={ok ? `${r?.start} às ${r?.end}` : "Sem permissão"}
                            >
                              {ok ? `${r?.start.slice(0, 2)}–${r?.end.slice(0, 2)}h` : "—"}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Tray>
      ) : (
        <Tray className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
          {personRules.map((r) => (
            <Card key={r.id} className="p-4">
              <div className="flex items-center justify-between">
                <MicroLabel className={r.temporary ? "text-amber-700 dark:text-amber-400" : undefined}>{r.temporary ? "Temporária" : "Individual"}</MicroLabel>
                <MetaLabel>v{r.version}</MetaLabel>
              </div>
              <p className="mt-2 text-sm font-medium">{lookups.people[r.targetId]?.name}</p>
              <p className="text-xs font-light text-muted-foreground">{r.start} às {r.end} · {daysLabel(r.days)}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {r.areaIds.map((a) => <Tag key={a}>{lookups.areas[a]?.name}</Tag>)}
              </div>
              {r.validTo && <p className="mt-3 border-t border-border/60 pt-2 font-mono text-[11px] text-muted-foreground">até {fmt.dateTime(r.validTo)}</p>}
            </Card>
          ))}
        </Tray>
      )}

      <section className="mt-8">
        <SectionTitle label="Versões" title="Histórico de publicação" />
        <Tray>
          <Card>
            <ul>
              {history.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-4 border-t border-border/60 px-4 py-2.5 first:border-t-0">
                  <span className="text-[13px]">
                    {r.targetType === "cargo" ? lookups.roles[r.targetId]?.name : lookups.people[r.targetId]?.name}{" "}
                    <span className="text-muted-foreground">· v{r.version}</span>
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {lookups.users[r.publishedById]?.name ?? "—"} · {fmt.dateTime(r.publishedAt)}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </Tray>
      </section>

      {open && (
        <RuleDrawer
          roles={roles}
          areas={areas}
          people={people}
          existing={rules}
          lookups={lookups}
          onClose={() => setOpen(false)}
          onPublished={(r) => {
            setRules((list) => [r, ...list]);
            setOpen(false);
          }}
        />
      )}
    </>
  );
}

function RuleDrawer({
  roles,
  areas,
  people,
  existing,
  lookups,
  onClose,
  onPublished,
}: {
  roles: JobRole[];
  areas: Area[];
  people: Person[];
  existing: AccessRule[];
  lookups: Lookups;
  onClose: () => void;
  onPublished: (r: AccessRule) => void;
}) {
  const { actor } = useSession();
  const [f, setF] = useState({
    targetType: "cargo" as "cargo" | "pessoa",
    targetId: "",
    areaIds: [] as string[],
    start: "06:00",
    end: "14:00",
    days: [1, 2, 3, 4, 5] as number[],
    temporary: false,
    validTo: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);

  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const draft: AccessRule = {
    id: "draft",
    targetType: f.targetType,
    targetId: f.targetId,
    areaIds: f.areaIds,
    start: f.start,
    end: f.end,
    days: f.days as Weekday[],
    validFrom: "",
    validTo: f.validTo || null,
    temporary: f.temporary,
    version: 0,
    publishedById: actor.id,
    publishedAt: "",
  };
  const preview = f.targetId && f.areaIds.length
    ? findConflicts([...existing, draft], (pid) => people.find((p) => p.id === pid)?.jobRoleId).filter((c) => c.a.id === "draft" || c.b.id === "draft")
    : [];

  async function publish() {
    const parsed = ruleSchema.safeParse(f);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setBusy(true);
    const r = await rulesService.publish(
      { ...parsed.data, days: parsed.data.days as Weekday[], validTo: parsed.data.validTo ? new Date(parsed.data.validTo).toISOString() : null },
      actor,
    );
    setBusy(false);
    onPublished(r);
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="rule-title">
      <button aria-label="Fechar" tabIndex={-1} className="absolute inset-0 cursor-default bg-black/50" onClick={onClose} />
      <aside className="animate-drawer relative flex h-full w-full max-w-lg flex-col overflow-y-auto border-l border-border/80 bg-background p-6">
        <div className="flex items-center justify-between">
          <h2 id="rule-title" className="text-xl font-[450] tracking-[-0.04em]">Nova regra de acesso</h2>
          <button onClick={onClose} className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground">
            <X className="size-4" /><span className="sr-only">Fechar</span>
          </button>
        </div>

        <div className="mt-6 flex flex-col gap-5">
          <Segmented
            label="Alvo"
            value={f.targetType}
            onChange={(v) => setF({ ...f, targetType: v, targetId: "" })}
            options={[{ value: "cargo", label: "Cargo" }, { value: "pessoa", label: "Pessoa" }]}
          />
          <Field label={f.targetType === "cargo" ? "Cargo" : "Pessoa"} htmlFor="rt" error={errors.targetId}>
            <Select id="rt" value={f.targetId} onChange={(e) => setF({ ...f, targetId: e.target.value })} invalid={!!errors.targetId}>
              <option value="">Escolha</option>
              {((f.targetType === "cargo" ? roles : people) as { id: string; name: string }[]).map((x) => (
                <option key={x.id} value={x.id}>{x.name}</option>
              ))}
            </Select>
          </Field>

          <div>
            <p className="mb-2 px-1 text-[0.8125rem] font-medium">Áreas permitidas</p>
            <div className="flex flex-wrap gap-1.5">
              {areas.map((a) => (
                <ToggleChip key={a.id} pressed={f.areaIds.includes(a.id)} onToggle={() => setF({ ...f, areaIds: toggle(f.areaIds, a.id) })}>
                  {a.name}
                </ToggleChip>
              ))}
            </div>
            {errors.areaIds && <p className="mt-1 px-1 text-xs text-rose-700 dark:text-rose-400">{errors.areaIds}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Início" htmlFor="rs" error={errors.start}>
              <Input id="rs" type="time" value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} />
            </Field>
            <Field label="Fim" htmlFor="re" error={errors.end}>
              <Input id="re" type="time" value={f.end} onChange={(e) => setF({ ...f, end: e.target.value })} invalid={!!errors.end} />
            </Field>
          </div>

          <div>
            <p className="mb-2 px-1 text-[0.8125rem] font-medium">Dias</p>
            <div className="flex flex-wrap gap-1.5">
              {WEEKDAYS_SHORT.map((d, i) => (
                <ToggleChip key={d} pressed={f.days.includes(i)} onToggle={() => setF({ ...f, days: toggle(f.days, i) })}>
                  {d}
                </ToggleChip>
              ))}
            </div>
            {errors.days && <p className="mt-1 px-1 text-xs text-rose-700 dark:text-rose-400">{errors.days}</p>}
          </div>

          <Checkbox checked={f.temporary} onChange={(e) => setF({ ...f, temporary: e.target.checked })} label="Regra temporária (expira sozinha)" />
          {f.temporary && (
            <Field label="Válida até" htmlFor="rv" error={errors.validTo}>
              <Input id="rv" type="datetime-local" value={f.validTo} onChange={(e) => setF({ ...f, validTo: e.target.value })} invalid={!!errors.validTo} />
            </Field>
          )}

          <div className="rounded-2xl bg-muted p-4 shadow-soft-sm">
            <MicroLabel>Prévia de conflitos</MicroLabel>
            {preview.length === 0 ? (
              <p className="mt-1 text-[13px] text-emerald-700 dark:text-emerald-300">Nenhum conflito com as regras atuais.</p>
            ) : (
              <ul className="mt-1">
                {preview.map((c, i) => (
                  <li key={i} className="text-[13px] text-amber-700 dark:text-amber-300">{lookups.areas[c.areaId]?.name}: {c.reason}</li>
                ))}
              </ul>
            )}
          </div>

          {Object.keys(errors).length > 0 && <FormMessage tone="error">Revise os campos destacados.</FormMessage>}
          <Button arrow="right" disabled={busy} onClick={publish}>{busy ? "Publicando" : "Publicar regra"}</Button>
          <p className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">Publicação gera nova versão e evento na auditoria</p>
        </div>
      </aside>
    </div>
  );
}
