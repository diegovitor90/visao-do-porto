"use client";

import { useState } from "react";
import { Check, CircleHelp, X } from "lucide-react";
import { visionEventsService, type VisionEvent, type VisionReview } from "@/services/epi/vision-events.service";
import { useSession } from "@/components/shell/session-provider";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form";
import { Segmented } from "@/components/ui/tabs";
import { Card, Tray } from "@/components/ui/surface";
import { MetaLabel } from "@/components/ui/typography";
import { cn } from "@/lib/utils";

const TYPE_LABEL: Record<VisionEvent["type"], string> = { INTRUSAO: "Intrusão", EPI_AUSENTE: "EPI ausente", EPI_INDETERMINADO: "EPI indeterminado" };
const TYPE_TONE: Record<VisionEvent["type"], string> = { INTRUSAO: "text-destructive", EPI_AUSENTE: "text-destructive", EPI_INDETERMINADO: "text-highlight" };
const REVIEW_LABEL: Record<VisionReview, string> = { PENDENTE: "Pendente", CONFIRMADO: "Confirmado", DESCARTADO: "Descartado", INDETERMINADO: "Indeterminado" };
const SOURCE_LABEL: Record<VisionEvent["source"], string> = { ARQUIVO: "Arquivo", WEBCAM: "Webcam", RTSP: "Câmera IP" };

type Filter = "pendentes" | "todos";

const hora = (iso: string) => new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

export function VisionEventsBoard({ initial, canReview, evidence }: { initial: VisionEvent[]; canReview: boolean; evidence: boolean }) {
  const { actor } = useSession();
  const [events, setEvents] = useState(initial);
  const [filter, setFilter] = useState<Filter>("pendentes");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [discarding, setDiscarding] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const list = events
    .filter((e) => filter === "todos" || e.review === "PENDENTE")
    .sort((a, b) => b.at.localeCompare(a.at));
  const pending = events.filter((e) => e.review === "PENDENTE").length;

  async function review(id: string, status: Exclude<VisionReview, "PENDENTE">, motivo = "") {
    if (status === "DESCARTADO" && motivo.trim().length < 3) return setError("Descreva o motivo do descarte.");
    setBusy(id);
    setError(null);
    try {
      const updated = await visionEventsService.review(id, status, motivo.trim(), actor);
      setEvents((all) => all.map((e) => (e.id === id ? updated : e)));
      setDiscarding(null);
      setReason("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Falha ao revisar.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented label="Filtro" value={filter} onChange={setFilter} options={[{ value: "pendentes", label: `Pendentes (${pending})` }, { value: "todos", label: `Todos (${events.length})` }]} />
      </div>
      {error && <FormMessage tone="error">{error}</FormMessage>}
      {list.length === 0 ? (
        <p className="text-[13px] text-muted-foreground">Nenhum evento {filter === "pendentes" ? "pendente" : "registrado"}.</p>
      ) : (
        <Tray>
          <ul className="flex flex-col gap-2">
            {list.map((e) => (
              <li key={e.id}>
                <Card className="grid gap-3 p-4 md:grid-cols-[1fr_auto] md:items-center">
                  <div className="flex min-w-0 gap-4">
                    {evidence && e.evidenceRef && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={`/api/b/vision/evidencias/${encodeURIComponent(e.evidenceRef)}`} alt="Evidência" className="h-20 w-32 shrink-0 rounded-lg object-cover" />
                    )}
                    <div className="min-w-0">
                      <p className={cn("font-pixel text-[11px] uppercase tracking-wider", TYPE_TONE[e.type])}>{TYPE_LABEL[e.type]}</p>
                      <p className="mt-1 text-[14px]">{e.explanation}</p>
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-muted-foreground">
                        <span><MetaLabel className="inline">Câmera</MetaLabel> {e.cameraId}</span>
                        <span><MetaLabel className="inline">Origem</MetaLabel> {SOURCE_LABEL[e.source]}</span>
                        <span><MetaLabel className="inline">Pessoa</MetaLabel> #{e.trackId}</span>
                        {e.confidence != null && <span><MetaLabel className="inline">Confiança</MetaLabel> {(e.confidence * 100).toFixed(0)}%</span>}
                        <span className="font-mono tabular-nums">{hora(e.at)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 md:justify-end">
                    {e.review !== "PENDENTE" || !canReview ? (
                      <span className="text-[13px] text-muted-foreground">{REVIEW_LABEL[e.review]}{e.reviewReason ? ` · ${e.reviewReason}` : ""}</span>
                    ) : discarding === e.id ? (
                      <form className="flex flex-wrap items-center gap-2" onSubmit={(ev) => { ev.preventDefault(); review(e.id, "DESCARTADO", reason); }}>
                        <input autoFocus value={reason} onChange={(ev) => setReason(ev.target.value)} maxLength={500} placeholder="Motivo do descarte" aria-label="Motivo do descarte" className="h-8 w-56 rounded-full border border-border bg-background px-3 text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                        <Button size="sm" type="submit" disabled={busy === e.id}>Descartar</Button>
                        <Button size="sm" variant="ghost" type="button" onClick={() => { setDiscarding(null); setReason(""); }}>Voltar</Button>
                      </form>
                    ) : (
                      <>
                        <Button size="sm" icon={<Check className="size-4" />} disabled={busy === e.id} onClick={() => review(e.id, "CONFIRMADO")}>Confirmar</Button>
                        <Button size="sm" variant="ghost" icon={<X className="size-4" />} disabled={busy === e.id} onClick={() => { setDiscarding(e.id); setReason(""); setError(null); }}>Descartar</Button>
                        <Button size="sm" variant="ghost" icon={<CircleHelp className="size-4" />} disabled={busy === e.id} onClick={() => review(e.id, "INDETERMINADO")}>Não dá pra saber</Button>
                      </>
                    )}
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </Tray>
      )}
    </div>
  );
}
