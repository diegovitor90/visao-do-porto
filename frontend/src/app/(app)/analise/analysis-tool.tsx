"use client";

import { useEffect, useRef, useState } from "react";
import { ImageUp, ScanSearch } from "lucide-react";
import { analysisService, MAX_IMAGE_BYTES, type Analysis, type AnalysisMode } from "@/services/analysis.service";
import { Segmented } from "@/components/ui/tabs";
import { useSession } from "@/components/shell/session-provider";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form";
import { Card, Tray } from "@/components/ui/surface";
import { MetaLabel, MicroLabel } from "@/components/ui/typography";
import { cn } from "@/lib/utils";

/**
 * Envia uma imagem para a Vision API e desenha as caixas de detecção.
 * A imagem não fica guardada no front; só a resposta aparece na tela.
 */
/** Rótulos do modelo em português (mesmos do ajuste T16 do pipeline). */
const LABELS: Record<string, string> = {
  person: "Pessoa", helmet: "Capacete", hardhat: "Capacete", vest: "Colete", safety_vest: "Colete",
  no_helmet: "Sem capacete", no_vest: "Sem colete",
};
const label = (name: string) => LABELS[name.toLowerCase()] ?? name;

export function AnalysisTool({ available }: { available: boolean }) {
  const { actor } = useSession();
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [res, setRes] = useState<Analysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [minConf, setMinConf] = useState(50);
  const [mode, setMode] = useState<AnalysisMode>("epi");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  function pick(f: File | undefined) {
    setRes(null);
    setError(null);
    if (!f) return;
    if (!["image/jpeg", "image/png"].includes(f.type)) return setError("Envie JPEG ou PNG.");
    if (f.size > MAX_IMAGE_BYTES) return setError("Imagem acima de 5 MB.");
    setFile(f);
    setUrl(URL.createObjectURL(f));
  }

  async function run() {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      setRes(await analysisService.analyze(file, actor, mode));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Falha na análise.");
    } finally {
      setBusy(false);
    }
  }

  const shown = res?.detections.filter((d) => d.confidence * 100 >= minConf) ?? [];

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
      <Tray>
        <Card className="p-3">
          {!url ? (
            <button
              onClick={() => input.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); }}
              className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border text-muted-foreground outline-none hover:bg-foreground/[0.03] focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ImageUp className="size-6" />
              <span className="text-[13px]">Arraste uma imagem ou clique para escolher (JPEG/PNG, até 5 MB)</span>
            </button>
          ) : (
            <div className="relative overflow-hidden rounded-2xl bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="Imagem enviada" className="block h-auto w-full" />
              {res && (
                <svg viewBox={`0 0 ${res.width} ${res.height}`} className="absolute inset-0 h-full w-full" aria-label="Detecções">
                  {shown.map((d, k) => (
                    <g key={k}>
                      <rect x={d.box.x1} y={d.box.y1} width={d.box.x2 - d.box.x1} height={d.box.y2 - d.box.y1} fill="none" stroke="#ef7a1d" strokeWidth={Math.max(2, res.width / 300)} rx={4} />
                      <text x={d.box.x1 + 4} y={d.box.y1 + Math.max(14, res.width / 50)} fill="#fff" fontSize={Math.max(12, res.width / 50)} style={{ paintOrder: "stroke", stroke: "#000", strokeWidth: 3 }}>
                        {label(d.className)} {(d.confidence * 100).toFixed(0)}%
                      </text>
                    </g>
                  ))}
                </svg>
              )}
            </div>
          )}
          <input ref={input} type="file" accept="image/jpeg,image/png" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
        </Card>
      </Tray>

      <div className="flex flex-col gap-3">
        <Tray>
          <Card className="gap-3 p-4">
            {!available && <FormMessage tone="info">A Vision API não está ligada. Defina VISION_API_URL no .env.local e rode o serviço (backend/fastapi).</FormMessage>}
            <Segmented label="O que detectar" value={mode} onChange={(v) => { setMode(v); setRes(null); }} options={[{ value: "epi", label: "EPI" }, { value: "pessoas", label: "Pessoas" }]} />
            <div className="flex flex-wrap gap-2">
              <Button icon={<ScanSearch className="size-4" />} disabled={!file || busy || !available} onClick={run}>{busy ? "Analisando…" : "Analisar"}</Button>
              {url && <Button variant="ghost" onClick={() => { setFile(null); setUrl(null); setRes(null); }}>Trocar imagem</Button>}
            </div>
            {error && <FormMessage tone="error">{error}</FormMessage>}
            {res && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-background px-3 py-2 shadow-soft-sm"><MetaLabel>Detecções</MetaLabel><p className="text-xl font-[450]">{shown.length}</p></div>
                  <div className="rounded-xl bg-background px-3 py-2 shadow-soft-sm"><MetaLabel>Modelo</MetaLabel><p className="truncate text-[13px]">{res.model}</p></div>
                </div>
                <label className="flex items-center gap-3 text-[13px]" htmlFor="minconf">
                  Confiança mínima
                  <input id="minconf" type="range" min={0} max={100} value={minConf} onChange={(e) => setMinConf(Number(e.target.value))} className="flex-1 accent-[var(--primary)]" />
                  <span className="w-10 text-right font-mono">{minConf}%</span>
                </label>
                <p className="text-[12px] text-muted-foreground">{res.message}</p>
              </>
            )}
          </Card>
        </Tray>
        {res && shown.length > 0 && (
          <Tray>
            <Card className="p-3">
              <MicroLabel className="px-1">Lista</MicroLabel>
              <ul className="mt-2 flex flex-col gap-1">
                {shown.map((d, k) => (
                  <li key={k} className={cn("flex justify-between rounded-lg bg-background px-3 py-1.5 text-[13px] shadow-soft-sm")}>
                    <span>{label(d.className)}</span>
                    <span className="font-mono tabular-nums">{(d.confidence * 100).toFixed(1).replace(".", ",")}%</span>
                  </li>
                ))}
              </ul>
            </Card>
          </Tray>
        )}
        <p className="px-1 text-[11px] leading-snug text-muted-foreground">
          EPI usa o modelo de capacete e colete; Pessoas usa o YOLO11n. Use só imagens autorizadas.
        </p>
      </div>
    </div>
  );
}
