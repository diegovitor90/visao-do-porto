"use client";

import { useMemo, useState } from "react";
import { Download, Printer } from "lucide-react";
import type { AuditCategory, AuditEvent } from "@/types/domain";
import type { Lookups } from "@/services/lookups";
import { useSession } from "@/components/shell/session-provider";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { Empty } from "@/components/ui/kpi";
import { Card, Tray } from "@/components/ui/surface";
import { Segmented } from "@/components/ui/tabs";
import { MetaLabel, MicroLabel } from "@/components/ui/typography";
import { AUDIT_CATEGORY_LABEL } from "@/lib/labels";
import { downloadCsv, toCsv } from "@/lib/security/csv";
import { cn, fmt } from "@/lib/utils";

const PERIODS = { "1h": 60, "24h": 1440, "7d": 10080 } as const;

export function AuditView({ events, lookups, nowMs, ownOnly }: { events: AuditEvent[]; lookups: Lookups; nowMs: number; ownOnly: boolean }) {
  const { can } = useSession();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<AuditCategory | "todas">("todas");
  const [area, setArea] = useState("todas");
  const [period, setPeriod] = useState<keyof typeof PERIODS>("24h");
  const [sel, setSel] = useState<string | null>(events[0]?.id ?? null);

  const actor = (e: AuditEvent) => (e.actorId ? lookups.users[e.actorId]?.name ?? e.actorId : "Sistema");
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return events.filter(
      (e) =>
        nowMs - new Date(e.at).getTime() <= PERIODS[period] * 60_000 &&
        (cat === "todas" || e.category === cat) &&
        (area === "todas" || e.areaId === area) &&
        (!t || `${e.action} ${e.targetLabel} ${e.details}`.toLowerCase().includes(t)),
    );
  }, [events, q, cat, area, period, nowMs]);
  const current = list.find((e) => e.id === sel) ?? list[0];

  function exportCsv() {
    const csv = toCsv(
      ["data_hora", "categoria", "acao", "alvo", "detalhes", "autor", "area"],
      list.map((e) => [fmt.dateTime(e.at), AUDIT_CATEGORY_LABEL[e.category], e.action, e.targetLabel, e.details, actor(e), e.areaId ? lookups.areas[e.areaId]?.name : ""]),
    );
    downloadCsv(`auditoria-${new Date(nowMs).toISOString().slice(0, 10)}.csv`, csv);
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <label htmlFor="aq" className="sr-only">Buscar</label>
        <Input id="aq" value={q} onChange={(e) => setQ(e.target.value)} maxLength={60} placeholder="Buscar pessoa, ação ou detalhe" className="max-w-xs" />
        <Select aria-label="Categoria" value={cat} onChange={(e) => setCat(e.target.value as AuditCategory | "todas")} className="w-40">
          <option value="todas">Todas</option>
          {Object.entries(AUDIT_CATEGORY_LABEL).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </Select>
        <Select aria-label="Área" value={area} onChange={(e) => setArea(e.target.value)} className="w-44">
          <option value="todas">Todas as áreas</option>
          {Object.values(lookups.areas).map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </Select>
        <Segmented label="Período" value={period} onChange={setPeriod} options={[{ value: "1h", label: "1h" }, { value: "24h", label: "24h" }, { value: "7d", label: "7 dias" }]} />
        {can("audit:export") && (
          <div className="ml-auto flex gap-2">
            <Button size="sm" variant="secondary" icon={<Download className="size-3.5" />} onClick={exportCsv}>CSV</Button>
            <Button size="sm" variant="secondary" icon={<Printer className="size-3.5" />} onClick={() => window.print()}>PDF</Button>
          </div>
        )}
      </div>
      {ownOnly && <p className="mb-4 px-1 font-mono text-[10px] tracking-wider text-amber-700 dark:text-amber-300/90 uppercase">Seu perfil vê apenas as próprias ações</p>}

      <div className="grid gap-6 xl:grid-cols-[1fr_400px]">
        <Tray>
          <Card>
            {list.length === 0 && <Empty title="Sem eventos">Nada no período e filtros escolhidos.</Empty>}
            <ol>
              {list.map((e) => (
                <li key={e.id} className="border-t border-border/60 first:border-t-0">
                  <button
                    onClick={() => setSel(e.id)}
                    className={cn(
                      "flex w-full items-start gap-4 px-4 py-3 text-left outline-none transition-colors duration-150 hover:bg-white/[0.03] focus-visible:bg-white/[0.04]",
                      current?.id === e.id && "bg-foreground/[0.05]",
                    )}
                  >
                    <span className="w-12 shrink-0 pt-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">{fmt.time(e.at)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-medium">{e.action} · {e.targetLabel}</span>
                      <span className="block truncate text-xs font-light text-muted-foreground">{e.details}</span>
                    </span>
                    <MicroLabel className={e.category === "alerta" ? "text-rose-700 dark:text-rose-400/90" : undefined}>{AUDIT_CATEGORY_LABEL[e.category]}</MicroLabel>
                  </button>
                </li>
              ))}
            </ol>
          </Card>
        </Tray>

        {current && (
          <Tray className="self-start">
            <Card className="p-5">
              <MicroLabel>Evento {current.id}</MicroLabel>
              <h2 className="mt-1 text-lg font-[450] tracking-[-0.04em]">{current.action}</h2>
              <p className="mt-1 text-[13px] text-foreground/70">{current.details}</p>
              <dl className="mt-4">
                {[
                  ["Quando", fmt.dateTime(current.at)],
                  ["Autor", actor(current)],
                  ["Alvo", current.targetLabel],
                  ["Pessoa", current.personId ? lookups.people[current.personId]?.name ?? "—" : "—"],
                  ["Área", current.areaId ? lookups.areas[current.areaId]?.name ?? "—" : "—"],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-t border-border/60 py-2.5">
                    <dt><MetaLabel>{k}</MetaLabel></dt>
                    <dd className="text-right text-[13px]">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">Registro imutável · assinado no backend</p>
            </Card>
          </Tray>
        )}
      </div>
    </>
  );
}
