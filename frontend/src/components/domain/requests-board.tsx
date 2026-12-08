"use client";

import { useState } from "react";
import { X } from "lucide-react";
import type { AccessRequest, RequestStatus } from "@/types/domain";
import type { Lookups } from "@/services/lookups";
import { requestsService } from "@/services/requests.service";
import { useSession } from "@/components/shell/session-provider";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input, Textarea } from "@/components/ui/form";
import { Segmented } from "@/components/ui/tabs";
import { Tray } from "@/components/ui/surface";
import { MetaLabel, MicroLabel } from "@/components/ui/typography";
import { REQUEST_STATUS_LABEL } from "@/lib/labels";
import { decisionSchema, fieldErrors, type FieldErrors } from "@/lib/validation";
import { cn, fmt, relative } from "@/lib/utils";

const COLS: RequestStatus[] = ["pendente", "aprovada", "negada"];
const TONE: Record<RequestStatus, string> = { pendente: "text-amber-700 dark:text-amber-400", aprovada: "text-emerald-700 dark:text-emerald-400", negada: "text-rose-700 dark:text-rose-400" };

export function RequestsBoard({ initial, lookups, nowMs }: { initial: AccessRequest[]; lookups: Lookups; nowMs: number }) {
  const [items, setItems] = useState(initial);
  const [sel, setSel] = useState<string | null>(null);
  const current = items.find((r) => r.id === sel) ?? null;

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-3">
        {COLS.map((col) => {
          const list = items.filter((r) => r.status === col);
          return (
            <section key={col}>
              <div className="mb-2 flex items-center justify-between px-1">
                <MicroLabel className={TONE[col]}>{REQUEST_STATUS_LABEL[col]}</MicroLabel>
                <span className="font-mono text-[11px] text-muted-foreground">{list.length}</span>
              </div>
              <Tray className="flex min-h-40 flex-col gap-2">
                {list.length === 0 && <p className="px-3 py-6 text-center text-xs text-muted-foreground">Vazio</p>}
                {list.map((r) => {
                  const p = lookups.people[r.personId];
                  return (
                    <button
                      key={r.id}
                      onClick={() => setSel(r.id)}
                      className="corner-squircle flex flex-col gap-2 rounded-2xl bg-muted p-4 text-left shadow-soft transition-shadow duration-150 outline-none hover:shadow-soft-md focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <div className="flex items-center gap-2.5">
                        {p && <Avatar name={p.name} hue={p.hue} size={28} />}
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium">{p?.name}</p>
                          <p className="truncate text-xs font-light text-muted-foreground">→ {lookups.areas[r.areaId]?.name}</p>
                        </div>
                      </div>
                      <p className="line-clamp-2 text-xs font-light text-muted-foreground">{r.reason}</p>
                      <div className="flex items-center justify-between border-t border-border/60 pt-2">
                        <MetaLabel>{fmt.dateTime(r.from)}</MetaLabel>
                        <MetaLabel>{relative(r.createdAt, nowMs)}</MetaLabel>
                      </div>
                    </button>
                  );
                })}
              </Tray>
            </section>
          );
        })}
      </div>

      {current && (
        <RequestDrawer
          req={current}
          lookups={lookups}
          onClose={() => setSel(null)}
          onDecided={(u) => {
            setItems((l) => l.map((x) => (x.id === u.id ? u : x)));
          }}
        />
      )}
    </>
  );
}

function RequestDrawer({ req, lookups, onClose, onDecided }: { req: AccessRequest; lookups: Lookups; onClose: () => void; onDecided: (r: AccessRequest) => void }) {
  const { can, actor } = useSession();
  const [mode, setMode] = useState<"aprovar" | "negar">("aprovar");
  const [until, setUntil] = useState("");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const p = lookups.people[req.personId];

  async function decide() {
    const input = mode === "aprovar" ? { decision: "aprovar" as const, until } : { decision: "negar" as const, reason };
    const parsed = decisionSchema.safeParse(input);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setBusy(true);
    await requestsService.decide(req.id, parsed.data, actor);
    setBusy(false);
    onDecided({
      ...req,
      status: mode === "aprovar" ? "aprovada" : "negada",
      decidedById: actor.id,
      decisionNote: parsed.data.decision === "aprovar" ? `Até ${fmt.dateTime(new Date(parsed.data.until).toISOString())}` : parsed.data.reason,
    });
  }

  const rows: [string, string][] = [
    ["Pessoa", `${p?.name ?? "—"} · ${p?.matricula ?? ""}`],
    ["Área", lookups.areas[req.areaId]?.name ?? "—"],
    ["Período", `${fmt.dateTime(req.from)} até ${fmt.dateTime(req.to)}`],
    ["Pedido por", lookups.users[req.requestedById]?.name ?? "—"],
  ];

  return (
    <div className="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="rq-title">
      <button aria-label="Fechar" tabIndex={-1} className="absolute inset-0 cursor-default bg-black/50" onClick={onClose} />
      <aside className="animate-drawer relative flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-border/80 bg-background p-6">
        <div className="flex items-start justify-between">
          <div>
            <MicroLabel className={TONE[req.status]}>{req.status}</MicroLabel>
            <h2 id="rq-title" className="mt-1 text-xl font-[450] tracking-[-0.04em]">Solicitação {req.id}</h2>
          </div>
          <button onClick={onClose} className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground">
            <X className="size-4" /><span className="sr-only">Fechar</span>
          </button>
        </div>
        <dl className="mt-6">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 border-t border-border/60 py-2.5">
              <dt><MetaLabel>{k}</MetaLabel></dt>
              <dd className="text-right text-[13px]">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 rounded-2xl bg-muted p-4 shadow-soft-sm">
          <MetaLabel>Motivo</MetaLabel>
          <p className="mt-1 text-[13px]">{req.reason}</p>
        </div>

        {req.status !== "pendente" ? (
          <div className="mt-4">
            <FormMessage tone={req.status === "aprovada" ? "ok" : "error"}>
              {req.status === "aprovada" ? "Aprovada" : "Negada"} por {lookups.users[req.decidedById ?? ""]?.name ?? "você"}: {req.decisionNote}
            </FormMessage>
          </div>
        ) : can("requests:approve") ? (
          <div className="mt-6 flex flex-col gap-4">
            <Segmented label="Decisão" value={mode} onChange={setMode} options={[{ value: "aprovar", label: "Aprovar" }, { value: "negar", label: "Negar" }]} />
            {mode === "aprovar" ? (
              <Field label="Liberado até" htmlFor="until" error={errors.until} hint="Gera regra temporária que expira sozinha">
                <Input id="until" type="datetime-local" value={until} onChange={(e) => setUntil(e.target.value)} invalid={!!errors.until} />
              </Field>
            ) : (
              <Field label="Motivo da negativa" htmlFor="reason" error={errors.reason} hint="O solicitante recebe no celular">
                <Textarea id="reason" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} invalid={!!errors.reason} />
              </Field>
            )}
            <Button variant={mode === "negar" ? "danger" : "primary"} arrow="right" disabled={busy} onClick={decide} className={cn("self-start")}>
              {mode === "aprovar" ? "Aprovar e criar regra" : "Negar pedido"}
            </Button>
          </div>
        ) : (
          <div className="mt-4">
            <FormMessage tone="info">Seu perfil pode ver solicitações, mas a decisão é do gestor de segurança.</FormMessage>
          </div>
        )}
      </aside>
    </div>
  );
}
