"use client";

import { useState } from "react";
import { Check, Footprints } from "lucide-react";
import type { AlertStatus } from "@/types/domain";
import { alertsService } from "@/services/monitoring.service";
import { useSession } from "@/components/shell/session-provider";
import { Button } from "@/components/ui/button";
import { FormMessage, Textarea } from "@/components/ui/form";
import { fieldErrors, noteSchema } from "@/lib/validation";

/** Ações do agente: "estou a caminho" assume o alerta; "resolvido" exige nota. */
export function AlertActions({ alertId, initialStatus }: { alertId: string; initialStatus: AlertStatus }) {
  const { actor } = useSession();
  const [status, setStatus] = useState(initialStatus);
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function onTheWay() {
    setBusy(true);
    const r = await alertsService.act(alertId, "acionar_agente", "A caminho", actor);
    setStatus(r.status);
    setBusy(false);
    setMsg({ tone: "ok", text: "Central avisada: você está a caminho." });
  }

  async function resolve() {
    const parsed = noteSchema.safeParse({ text: note });
    if (!parsed.success) return setMsg({ tone: "error", text: fieldErrors(parsed.error).text ?? "Escreva uma nota" });
    setBusy(true);
    const r = await alertsService.act(alertId, "resolver", parsed.data.text, actor);
    setStatus(r.status);
    setBusy(false);
    setMsg({ tone: "ok", text: "Alerta encerrado e registrado na auditoria." });
  }

  if (status === "resolvido") return msg ? <FormMessage tone="ok">{msg.text}</FormMessage> : <FormMessage tone="info">Alerta já resolvido.</FormMessage>;

  return (
    <div className="flex flex-col gap-3">
      {status === "aberto" && (
        <Button size="lg" onClick={onTheWay} disabled={busy} icon={<Footprints className="size-4" />} className="w-full">
          Estou a caminho
        </Button>
      )}
      <label htmlFor="mnote" className="px-1 text-[0.8125rem] font-medium">Nota para encerrar</label>
      <Textarea id="mnote" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder="O que foi verificado no local?" className="text-base" />
      <Button size="lg" variant="secondary" onClick={resolve} disabled={busy} icon={<Check className="size-4" />} className="w-full">
        Resolvido
      </Button>
      {msg && <FormMessage tone={msg.tone}>{msg.text}</FormMessage>}
    </div>
  );
}
