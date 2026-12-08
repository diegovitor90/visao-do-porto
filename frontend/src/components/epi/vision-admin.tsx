"use client";

import { useState } from "react";
import { Play, Rocket } from "lucide-react";
import type { VisionConfig } from "@/types/epi";
import { visionService } from "@/services/epi/vision.service";
import { useSession } from "@/components/shell/session-provider";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, FormMessage, Input } from "@/components/ui/form";
import { Card, Tray } from "@/components/ui/surface";
import { MetaLabel, MicroLabel, SectionTitle } from "@/components/ui/typography";
import { EPI_LABEL, pct } from "@/lib/epi-labels";
import { fieldErrors, visionThresholdsSchema } from "@/lib/validation";
import { cn, fmt } from "@/lib/utils";

const JOB_LABEL = { na_fila: "Na fila", treinando: "Treinando", concluido: "Concluído", falhou: "Falhou" } as const;

function Slider({ id, label, hint, value, onChange, error }: { id: string; label: string; hint: string; value: number; onChange: (v: number) => void; error?: string }) {
  return (
    <Field label={label} htmlFor={id} hint={hint} error={error}>
      <div className="flex items-center gap-3">
        <input id={id} type="range" min={0} max={100} value={value} onChange={(e) => onChange(Number(e.target.value))} className="flex-1 accent-[var(--primary)]" />
        <span className="w-12 text-right font-mono text-sm tabular-nums">{value}%</span>
      </div>
    </Field>
  );
}

/**
 * Ajuste e treino da visão computacional (SUPERADMIN).
 * O front não treina nada: envia a configuração e pede jobs ao backend do EPI Vision.
 */
export function VisionAdmin({ initial }: { initial: VisionConfig }) {
  const { actor } = useSession();
  const [cfg, setCfg] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const t = cfg.thresholds;
  const setT = (k: keyof VisionConfig["thresholds"], v: number) => setCfg({ ...cfg, thresholds: { ...t, [k]: v } });

  async function save() {
    const parsed = visionThresholdsSchema.safeParse(t);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setBusy(true);
    try {
      await visionService.save({ thresholds: t, fusion: cfg.fusion, dedupWindowMin: cfg.dedupWindowMin, classes: cfg.classes }, actor);
      setMsg({ tone: "ok", text: "Configuração enviada ao EPI Vision. Vale a partir da próxima detecção." });
    } catch (e) {
      setMsg({ tone: "error", text: e instanceof Error ? e.message : "Falha ao salvar." });
    } finally {
      setBusy(false);
    }
  }

  async function train() {
    const job = await visionService.train(actor);
    setCfg({ ...cfg, training: { ...cfg.training, jobs: [{ ...job, samples: cfg.model.dataset + cfg.training.labeledFromReview }, ...cfg.training.jobs] } });
    setMsg({ tone: "ok", text: "Treino pedido ao backend. Ele roda fora do navegador; o resultado aparece na lista." });
  }

  async function promote(id: string) {
    await visionService.promote(id, actor);
    setCfg({ ...cfg, training: { ...cfg.training, jobs: cfg.training.jobs.map((j) => ({ ...j, promoted: j.id === id })) } });
    setMsg({ tone: "ok", text: "Modelo promovido para produção." });
  }

  return (
    <div className="flex flex-col gap-10">
      <Tray className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Modelo em produção", cfg.model.version],
          ["Detector", cfg.model.detector],
          ["mAP@50", pct(cfg.model.mAP50, 0)],
          ["Imagens no treino", cfg.model.dataset.toLocaleString("pt-BR")],
        ].map(([k, v]) => (
          <Card key={k} className="p-4">
            <MicroLabel>{k}</MicroLabel>
            <p className="mt-2 text-lg font-[450] tracking-[-0.03em]">{v}</p>
          </Card>
        ))}
      </Tray>

      {msg && <FormMessage tone={msg.tone}>{msg.text}</FormMessage>}

      <section>
        <SectionTitle label="Limiares" title="Quando confiar, revisar ou descartar" action={<Button disabled={busy} onClick={save}>{busy ? "Salvando…" : "Salvar ajustes"}</Button>} />
        <Tray className="grid gap-2 lg:grid-cols-2">
          <Card className="gap-5 p-5">
            <MicroLabel>Identificação</MicroLabel>
            <Slider id="th-auto" label="Aceitar automaticamente acima de" hint="Acima disso não passa por pessoa" value={t.identityAuto} onChange={(v) => setT("identityAuto", v)} error={errors.identityAuto} />
            <Slider id="th-review" label="Mandar para revisão humana acima de" hint="Abaixo disso a detecção é descartada" value={t.identityReview} onChange={(v) => setT("identityReview", v)} error={errors.identityReview} />
            <div className="h-2 overflow-hidden rounded-full bg-foreground/10" aria-hidden>
              <div className="flex h-full">
                <span className="bg-foreground/15" style={{ width: `${t.identityReview}%` }} />
                <span className="bg-amber-400/70" style={{ width: `${Math.max(0, t.identityAuto - t.identityReview)}%` }} />
                <span className="flex-1 bg-emerald-400/70" />
              </div>
            </div>
            <MetaLabel>Descarta · revisão humana · automático</MetaLabel>
          </Card>
          <Card className="gap-5 p-5">
            <MicroLabel>EPI</MicroLabel>
            <Slider id="th-epi" label="Afirmar EPI presente acima de" hint="Confiança do detector" value={t.epiPresent} onChange={(v) => setT("epiPresent", v)} />
            <Slider id="th-occ" label="Oclusão que vira 'não visível'" hint="Acima disso não acusa EPI ausente" value={t.occlusionNotVisible} onChange={(v) => setT("occlusionNotVisible", v)} />
            <div className="grid grid-cols-3 gap-3">
              <Field label="Fusão (s)" htmlFor="fu-win" hint="Janela entre câmeras">
                <Input id="fu-win" type="number" min={1} max={120} value={cfg.fusion.windowSec} onChange={(e) => setCfg({ ...cfg, fusion: { ...cfg.fusion, windowSec: Number(e.target.value) } })} />
              </Field>
              <Field label="Mín. câmeras" htmlFor="fu-min" hint="Para confirmar">
                <Input id="fu-min" type="number" min={1} max={5} value={cfg.fusion.minCameras} onChange={(e) => setCfg({ ...cfg, fusion: { ...cfg.fusion, minCameras: Number(e.target.value) } })} />
              </Field>
              <Field label="Agrupar (min)" htmlFor="dedup" hint="Sem duplicar">
                <Input id="dedup" type="number" min={1} max={240} value={cfg.dedupWindowMin} onChange={(e) => setCfg({ ...cfg, dedupWindowMin: Number(e.target.value) })} />
              </Field>
            </div>
          </Card>
        </Tray>
      </section>

      <section>
        <SectionTitle label="Classes" title="O que o detector procura" />
        <Tray>
          <Card className="p-2">
            <ul className="grid gap-1 sm:grid-cols-2 xl:grid-cols-4">
              {cfg.classes.map((c, i) => (
                <li key={c.item} className="flex flex-col gap-2 rounded-xl bg-background px-3 py-2.5 shadow-soft-sm">
                  <Checkbox label={EPI_LABEL[c.item]} checked={c.enabled} onChange={(e) => setCfg({ ...cfg, classes: cfg.classes.map((x, k) => (k === i ? { ...x, enabled: e.target.checked } : x)) })} />
                  <div className="flex items-center gap-2">
                    <input aria-label={`Confiança mínima ${EPI_LABEL[c.item]}`} type="range" min={30} max={99} value={c.minConfidence} disabled={!c.enabled} onChange={(e) => setCfg({ ...cfg, classes: cfg.classes.map((x, k) => (k === i ? { ...x, minConfidence: Number(e.target.value) } : x)) })} className="flex-1 accent-[var(--primary)]" />
                    <span className="w-10 text-right font-mono text-xs tabular-nums">{c.minConfidence}%</span>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </Tray>
      </section>

      <section>
        <SectionTitle
          label="Treino"
          title="Retreinar com as revisões humanas"
          action={<Button variant="secondary" icon={<Play className="size-3.5" />} onClick={train}>Pedir novo treino</Button>}
        />
        <p className="mb-3 px-1 text-[13px] text-muted-foreground">
          {cfg.training.labeledFromReview.toLocaleString("pt-BR")} imagens já rotuladas pela revisão humana · {cfg.training.pendingLabels} aguardando revisão. O treino roda no servidor do EPI Vision; aqui só pede e acompanha.
        </p>
        <Tray>
          <div className="corner-squircle overflow-hidden rounded-2xl bg-muted shadow-soft">
            {cfg.training.jobs.map((j) => (
              <div key={j.id} className="flex flex-wrap items-center gap-3 border-t border-border/60 px-4 py-3 first:border-t-0">
                <span className="font-mono text-[13px]">{j.id}</span>
                <span className="text-[13px] text-muted-foreground">{fmt.dateTime(j.createdAt)}</span>
                <span className="text-[13px]">{j.samples.toLocaleString("pt-BR")} imagens</span>
                <span className="font-mono text-[13px]">{j.mAP50 !== null ? `mAP ${pct(j.mAP50, 0)}` : "—"}</span>
                <span className={cn("font-pixel ml-auto text-[10px] tracking-wider uppercase", j.status === "falhou" ? "text-rose-700 dark:text-rose-400" : j.status === "concluido" ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400")}>
                  {j.promoted ? "Em produção" : JOB_LABEL[j.status]}
                </span>
                {j.status === "concluido" && !j.promoted && (
                  <Button size="sm" variant="secondary" icon={<Rocket className="size-3.5" />} onClick={() => promote(j.id)}>Promover</Button>
                )}
              </div>
            ))}
          </div>
        </Tray>
      </section>
    </div>
  );
}
