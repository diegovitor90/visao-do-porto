"use client";

import { useState } from "react";
import type { Channel, NotificationRule, Shift } from "@/types/domain";
import type { Lookups } from "@/services/lookups";
import { notificationsService } from "@/services/users.service";
import { useSession } from "@/components/shell/session-provider";
import { Button } from "@/components/ui/button";
import { FormMessage, Input, ToggleChip } from "@/components/ui/form";
import { SeverityLabel } from "@/components/ui/badges";
import { Card, Tray } from "@/components/ui/surface";
import { MetaLabel, SectionTitle } from "@/components/ui/typography";

const CHANNELS: { value: Channel; label: string }[] = [
  { value: "painel", label: "Painel" },
  { value: "push", label: "Push" },
  { value: "sms", label: "SMS" },
  { value: "ligacao", label: "Ligação" },
];

export function NotificationsAdmin({ initial, shifts, lookups }: { initial: NotificationRule[]; shifts: Shift[]; lookups: Lookups }) {
  const { actor } = useSession();
  const [rules, setRules] = useState(initial);
  const [msg, setMsg] = useState<string | null>(null);

  const update = (id: string, patch: Partial<NotificationRule>) => setRules((l) => l.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  async function save() {
    if (rules.some((r) => r.channels.length === 0)) return setMsg("erro:Toda regra precisa de pelo menos um canal.");
    await notificationsService.save(rules, actor);
    setMsg("ok:Regras de notificação salvas.");
  }

  return (
    <>
      <Tray className="flex flex-col gap-2">
        {rules.map((r) => (
          <Card key={r.id} className="grid gap-3 p-4 md:grid-cols-[1.3fr_1.4fr_auto_150px] md:items-center">
            <div>
              <SeverityLabel severity={r.severity} />
              <p className="mt-0.5 text-[13px] font-medium">{r.label}</p>
            </div>
            <p className="text-[13px] text-muted-foreground">{r.recipients}</p>
            <div className="flex flex-wrap gap-1.5">
              {CHANNELS.map((c) => (
                <ToggleChip
                  key={c.value}
                  pressed={r.channels.includes(c.value)}
                  onToggle={() => update(r.id, { channels: r.channels.includes(c.value) ? r.channels.filter((x) => x !== c.value) : [...r.channels, c.value] })}
                >
                  {c.label}
                </ToggleChip>
              ))}
            </div>
            <label className="flex items-center gap-2">
              <span className="sr-only">Escalar após minutos</span>
              <Input
                type="number"
                min={1}
                max={240}
                value={r.escalateAfterMin ?? ""}
                placeholder="—"
                onChange={(e) => update(r.id, { escalateAfterMin: e.target.value ? Math.min(240, Math.max(1, Number(e.target.value))) : null })}
                className="w-20"
              />
              <MetaLabel>min</MetaLabel>
            </label>
          </Card>
        ))}
      </Tray>
      <div className="mt-4 flex items-center gap-3">
        <Button arrow="right" onClick={save}>Salvar</Button>
        {msg && <FormMessage tone={msg.startsWith("ok:") ? "ok" : "error"}>{msg.slice(msg.indexOf(":") + 1)}</FormMessage>}
      </div>

      <section className="mt-10">
        <SectionTitle label="Plantão" title="Escala de turnos" />
        <Tray className="grid gap-2 md:grid-cols-3">
          {shifts.map((s) => (
            <Card key={s.id} className="p-4">
              <MetaLabel>{s.start} às {s.end}</MetaLabel>
              <p className="mt-1 text-sm font-medium">{s.name}</p>
              <p className="text-xs font-light text-muted-foreground">Supervisor: {lookups.users[s.supervisorId]?.name}</p>
            </Card>
          ))}
        </Tray>
      </section>
    </>
  );
}
