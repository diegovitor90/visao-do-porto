"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import type { ReviewItem } from "@/types/epi";
import type { Lookups } from "@/services/lookups";
import { reviewService } from "@/services/epi/vision.service";
import { useSession } from "@/components/shell/session-provider";
import { FacePlaceholder } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/kpi";
import { Card, Tray } from "@/components/ui/surface";
import { Segmented } from "@/components/ui/tabs";
import { MetaLabel, MicroLabel } from "@/components/ui/typography";
import { EPI_LABEL } from "@/lib/epi-labels";
import { cn, relative } from "@/lib/utils";
import { StateTag } from "./epi-ui";

/** Item 2: revisão humana das detecções de baixa confiança. Cada decisão vira rótulo de treino. */
export function ReviewQueue({ initial, lookups, nowMs, blurFaces, thresholds }: { initial: ReviewItem[]; lookups: Lookups; nowMs: number; blurFaces: boolean; thresholds: { auto: number; review: number } }) {
  const { actor } = useSession();
  const [list, setList] = useState(initial);
  const [tab, setTab] = useState<"pendente" | "decididos">("pendente");
  const [pick, setPick] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);

  const rows = list.filter((r) => (tab === "pendente" ? r.status === "pendente" : r.status !== "pendente"));

  async function decide(r: ReviewItem, status: "confirmado" | "rejeitado") {
    setBusy(r.id);
    try {
      const personId = r.kind === "identidade" ? pick[r.id] ?? r.candidates[0]?.personId : undefined;
      await reviewService.decide(r.id, { status, personId }, actor);
      setList((l) => l.map((x) => (x.id === r.id ? { ...x, status, decidedById: actor.id } : x)));
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Segmented
          label="Fila"
          value={tab}
          onChange={setTab}
          options={[
            { value: "pendente", label: `Pendentes (${list.filter((r) => r.status === "pendente").length})` },
            { value: "decididos", label: "Decididos" },
          ]}
        />
        <MetaLabel className="ml-auto">Entra na fila: confiança entre {thresholds.review}% e {thresholds.auto}%</MetaLabel>
      </div>
      {rows.length === 0 && <Tray><Empty title="Fila vazia">Nada para revisar agora.</Empty></Tray>}
      <div className="grid gap-3 lg:grid-cols-2">
        {rows.map((r) => {
          const chosen = pick[r.id] ?? r.candidates[0]?.personId;
          return (
            <Tray key={r.id}>
              <Card className="p-4">
                <div className="flex items-center justify-between">
                  <MicroLabel>{r.kind === "identidade" ? "Quem é?" : "O EPI está lá?"}</MicroLabel>
                  <MetaLabel>{lookups.cameras[r.cameraId]?.code} · {lookups.areas[r.areaId]?.name} · {relative(r.at, nowMs)}</MetaLabel>
                </div>
                <div className="mt-3 grid grid-cols-[140px_1fr] gap-4">
                  <FacePlaceholder name={`${r.confidence}%`} hue={210} label="Captura" blurred={blurFaces && r.kind === "epi"} />
                  <div className="flex flex-col gap-2">
                    {r.kind === "identidade" ? (
                      <fieldset className="flex flex-col gap-1.5">
                        <legend className="mb-1 text-[13px] text-muted-foreground">Candidatos</legend>
                        {r.candidates.map((c) => (
                          <label key={c.personId} className={cn("flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-[13px] shadow-soft-sm", chosen === c.personId ? "bg-primary/15" : "bg-background")}>
                            <span className="flex items-center gap-2">
                              <input type="radio" name={`cand-${r.id}`} checked={chosen === c.personId} disabled={r.status !== "pendente"} onChange={() => setPick({ ...pick, [r.id]: c.personId })} className="accent-[var(--primary)]" />
                              {lookups.people[c.personId]?.name}
                            </span>
                            <span className="font-mono text-xs tabular-nums text-muted-foreground">{c.confidence}%</span>
                          </label>
                        ))}
                      </fieldset>
                    ) : (
                      r.epi && (
                        <div className="rounded-xl bg-background px-3 py-2.5 shadow-soft-sm">
                          <p className="text-[13px] font-medium">{EPI_LABEL[r.epi.item]}</p>
                          <p className="mt-1 flex items-center gap-2"><StateTag state={r.epi.state} /><span className="font-mono text-xs text-muted-foreground">{r.epi.confidence}%</span></p>
                          <p className="mt-1 text-xs text-muted-foreground">Pessoa: {lookups.people[r.candidates[0]?.personId]?.name ?? "—"}</p>
                        </div>
                      )
                    )}
                    {r.status === "pendente" ? (
                      <div className="mt-auto flex flex-wrap gap-2 pt-1">
                        <Button size="sm" disabled={busy === r.id} icon={<Check className="size-3.5" />} onClick={() => decide(r, "confirmado")}>
                          {r.kind === "identidade" ? "Confirmar pessoa" : "Confirmar leitura"}
                        </Button>
                        <Button size="sm" variant="secondary" disabled={busy === r.id} icon={<X className="size-3.5" />} onClick={() => decide(r, "rejeitado")}>
                          {r.kind === "identidade" ? "Nenhum destes" : "Leitura errada"}
                        </Button>
                      </div>
                    ) : (
                      <MicroLabel className={cn("mt-auto", r.status === "confirmado" ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400")}>
                        {r.status} · {lookups.users[r.decidedById ?? ""]?.name ?? "você"}
                      </MicroLabel>
                    )}
                  </div>
                </div>
              </Card>
            </Tray>
          );
        })}
      </div>
    </>
  );
}
