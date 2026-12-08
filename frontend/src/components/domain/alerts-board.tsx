"use client";

import { useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import type { Alert, AlertStatus, Severity } from "@/types/domain";
import type { Lookups } from "@/services/lookups";
import { Tray } from "@/components/ui/surface";
import { SeverityDot, SeverityLabel } from "@/components/ui/badges";
import { Segmented } from "@/components/ui/tabs";
import { Select } from "@/components/ui/form";
import { Empty } from "@/components/ui/kpi";
import { ALERT_TYPE_LABEL } from "@/lib/labels";
import { cn, fmt } from "@/lib/utils";
import { AlertDrawer } from "./alert-drawer";

const ORDER: Record<Severity, number> = { critico: 0, atencao: 1, info: 2 };

export function AlertsBoard({ initial, lookups, nowMs, initialId }: { initial: Alert[]; lookups: Lookups; nowMs: number; initialId?: string }) {
  const [alerts, setAlerts] = useState(initial);
  const [tab, setTab] = useState<AlertStatus>("aberto");
  const [sev, setSev] = useState<Severity | "todas">("todas");
  const [area, setArea] = useState("todas");
  const [selected, setSelected] = useState<string | null>(initialId && initial.some((a) => a.id === initialId) ? initialId : null);

  const counts = useMemo(
    () => ({
      aberto: alerts.filter((a) => a.status === "aberto").length,
      tratamento: alerts.filter((a) => a.status === "tratamento").length,
      resolvido: alerts.filter((a) => a.status === "resolvido").length,
    }),
    [alerts],
  );

  const rows = alerts
    .filter((a) => a.status === tab && (sev === "todas" || a.severity === sev) && (area === "todas" || a.areaId === area))
    .sort((a, b) => ORDER[a.severity] - ORDER[b.severity] || b.at.localeCompare(a.at));

  const current = alerts.find((a) => a.id === selected) ?? null;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Segmented
          label="Status dos alertas"
          value={tab}
          onChange={setTab}
          options={[
            { value: "aberto", label: `Abertos (${counts.aberto})` },
            { value: "tratamento", label: `Em tratamento (${counts.tratamento})` },
            { value: "resolvido", label: `Resolvidos (${counts.resolvido})` },
          ]}
        />
        <div className="ml-auto flex gap-2">
          <label className="sr-only" htmlFor="f-sev">Severidade</label>
          <Select id="f-sev" value={sev} onChange={(e) => setSev(e.target.value as Severity | "todas")} className="w-40">
            <option value="todas">Toda severidade</option>
            <option value="critico">Crítico</option>
            <option value="atencao">Atenção</option>
            <option value="info">Info</option>
          </Select>
          <label className="sr-only" htmlFor="f-area">Área</label>
          <Select id="f-area" value={area} onChange={(e) => setArea(e.target.value)} className="w-44">
            <option value="todas">Todas as áreas</option>
            {Object.values(lookups.areas).map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </Select>
        </div>
      </div>

      <Tray>
        <div className="corner-squircle overflow-hidden rounded-2xl bg-muted shadow-soft">
          <div className="hidden grid-cols-[110px_1.1fr_1.2fr_1fr_80px_110px_1fr_24px] gap-3 border-b border-border/80 px-4 py-2.5 md:grid">
            {["Severidade", "Tipo", "Pessoa / QR", "Área", "Hora", "SLA", "Responsável", ""].map((h) => (
              <span key={h} className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">{h}</span>
            ))}
          </div>
          {rows.length === 0 && <Empty title="Nada por aqui">Nenhum alerta com esses filtros.</Empty>}
          <ul>
            {rows.map((a) => {
              const elapsed = Math.round((nowMs - new Date(a.at).getTime()) / 60_000);
              const late = a.status !== "resolvido" && elapsed > a.slaMinutes;
              const person = a.personId ? lookups.people[a.personId] : null;
              return (
                <li key={a.id} className="border-t border-border/60 first:border-t-0">
                  <button
                    onClick={() => setSelected(a.id)}
                    className={cn(
                      "grid w-full grid-cols-1 gap-1 px-4 py-3 text-left outline-none transition-colors duration-150 hover:bg-white/[0.03] focus-visible:bg-white/[0.04] md:grid-cols-[110px_1.1fr_1.2fr_1fr_80px_110px_1fr_24px] md:items-center md:gap-3",
                      a.severity === "critico" && a.status !== "resolvido" && "bg-rose-500/[0.06]",
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <SeverityDot severity={a.severity} pulse={a.severity === "critico" && a.status === "aberto"} />
                      <SeverityLabel severity={a.severity} />
                    </span>
                    <span className="text-[13px] font-medium">{ALERT_TYPE_LABEL[a.type]}</span>
                    <span className="truncate text-[13px]">
                      {person?.name ?? (a.qrCode ? <span className="font-mono">{a.qrCode}</span> : "—")}
                    </span>
                    <span className="truncate text-[13px] text-muted-foreground">{lookups.areas[a.areaId]?.name}</span>
                    <span className="font-mono text-xs tabular-nums text-muted-foreground">{fmt.time(a.at)}</span>
                    <span className={cn("font-mono text-xs", late ? "text-rose-700 dark:text-rose-300" : "text-muted-foreground")}>
                      {a.status === "resolvido" ? "ok" : late ? `+${elapsed - a.slaMinutes} min` : `${a.slaMinutes - elapsed} min`}
                    </span>
                    <span className="truncate text-[13px] text-muted-foreground">{a.ownerId ? lookups.users[a.ownerId]?.name : "sem dono"}</span>
                    <ChevronRight className="hidden size-4 text-muted-foreground md:block" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </Tray>
      <p className="mt-3 px-1 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
        Clique na linha para abrir o detalhe · Esc fecha
      </p>

      {current && (
        <AlertDrawer
          alert={current}
          lookups={lookups}
          nowMs={nowMs}
          onClose={() => setSelected(null)}
          onUpdate={(u) => setAlerts((list) => list.map((x) => (x.id === u.id ? u : x)))}
        />
      )}
    </>
  );
}
