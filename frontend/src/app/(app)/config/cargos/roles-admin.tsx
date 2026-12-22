"use client";

import { useState } from "react";
import type { Area, JobRole } from "@/types/domain";
import { jobRolesService } from "@/services/people.service";
import { useSession } from "@/components/shell/session-provider";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input, ToggleChip } from "@/components/ui/form";
import { Card, Tray } from "@/components/ui/surface";
import { MetaLabel, MicroLabel } from "@/components/ui/typography";
import { cn, WEEKDAYS_SHORT } from "@/lib/utils";

export function RolesAdmin({ initial, areas }: { initial: JobRole[]; areas: Area[] }) {
  const { actor } = useSession();
  const [roles, setRoles] = useState(initial);
  const [sel, setSel] = useState(initial[0]?.id);
  const role = roles.find((r) => r.id === sel);
  const [draft, setDraft] = useState<JobRole | undefined>(role);
  const [msg, setMsg] = useState<string | null>(null);

  function pick(id: string) {
    setSel(id);
    setDraft(roles.find((r) => r.id === id));
    setMsg(null);
  }

  async function save() {
    if (!draft) return;
    if (draft.defaultStart >= draft.defaultEnd) return setMsg("erro:Início deve ser antes do fim.");
    if (!draft.defaultAreaIds.length || !draft.days.length) return setMsg("erro:Escolha áreas e dias.");
    await jobRolesService.update(draft, actor);
    setRoles((l) => l.map((r) => (r.id === draft.id ? draft : r)));
    setMsg(`ok:Salvo e aplicado às ${draft.headcount} pessoas do cargo.`);
  }

  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      <Tray className="self-start">
        <Card className="py-2">
          <MicroLabel className="px-4 py-2">Cargos</MicroLabel>
          <ul>
            {roles.map((r) => (
              <li key={r.id}>
                <button
                  onClick={() => pick(r.id)}
                  aria-current={sel === r.id}
                  className={cn("flex w-full items-center justify-between px-4 py-2 text-left text-[13px] transition-colors hover:bg-white/[0.03]", sel === r.id && "bg-foreground/[0.06] font-medium")}
                >
                  {r.name}
                  <span className="font-mono text-[11px] text-muted-foreground">{r.headcount}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </Tray>

      {draft && (
        <Tray className="self-start">
          <Card className="flex flex-col gap-5 p-5">
            <div>
              <MetaLabel>{draft.headcount} pessoas no cargo</MetaLabel>
              <h2 className="mt-1 text-xl font-[450] tracking-[-0.04em]">{draft.name}</h2>
            </div>
            <div>
              <p className="mb-2 px-1 text-[0.8125rem] font-medium">Áreas padrão</p>
              <div className="flex flex-wrap gap-1.5">
                {areas.map((a) => (
                  <ToggleChip key={a.id} pressed={draft.defaultAreaIds.includes(a.id)} onToggle={() => setDraft({ ...draft, defaultAreaIds: toggle(draft.defaultAreaIds, a.id) })}>
                    {a.name}
                  </ToggleChip>
                ))}
              </div>
            </div>
            <div className="grid max-w-sm grid-cols-2 gap-3">
              <Field label="Início" htmlFor="rs"><Input id="rs" type="time" value={draft.defaultStart} onChange={(e) => setDraft({ ...draft, defaultStart: e.target.value })} /></Field>
              <Field label="Fim" htmlFor="re"><Input id="re" type="time" value={draft.defaultEnd} onChange={(e) => setDraft({ ...draft, defaultEnd: e.target.value })} /></Field>
            </div>
            <div>
              <p className="mb-2 px-1 text-[0.8125rem] font-medium">Dias</p>
              <div className="flex flex-wrap gap-1.5">
                {WEEKDAYS_SHORT.map((d, i) => (
                  <ToggleChip key={d} pressed={draft.days.includes(i as JobRole["days"][number])} onToggle={() => setDraft({ ...draft, days: toggle(draft.days, i as JobRole["days"][number]) })}>
                    {d}
                  </ToggleChip>
                ))}
              </div>
            </div>
            {msg && <FormMessage tone={msg.startsWith("ok:") ? "ok" : "error"}>{msg.slice(msg.indexOf(":") + 1)}</FormMessage>}
            <Button arrow="right" onClick={save} className="self-start">Salvar e aplicar</Button>
          </Card>
        </Tray>
      )}
    </div>
  );
}
