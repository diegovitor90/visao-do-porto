"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Video, VideoOff } from "lucide-react";
import { webcamService, type WebcamPerson, type WebcamResult } from "@/services/epi/webcam.service";
import { SECTORS } from "@/services/epi/mappers";
import { Button, ButtonLink } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form";
import { Card, Tray } from "@/components/ui/surface";
import { MetaLabel, MicroLabel } from "@/components/ui/typography";
import { cn } from "@/lib/utils";

const FRAME_WIDTH = 640;
const PAUSE_MS = 250;
const RETRY_MS = 2000;

const EPIS = [["helmet", "Capacete"], ["vest", "Colete"]] as const;
const SERVICE_LABEL: Record<string, string> = { identity: "identidade", fusion: "fusão", rules: "regras", incident: "incidentes" };
const OK = "text-emerald-700 dark:text-emerald-400";
const BAD = "text-rose-700 dark:text-rose-400";
const UNSURE = "text-amber-700 dark:text-amber-400";

function ppeLabel(status: string | undefined) {
  if (status === "DETECTED" || status === "PROPER" || status === "PRESENT") return { text: "Detectado", tone: OK };
  if (status === "MISSING") return { text: "Ausente", tone: BAD };
  return { text: "Não visível", tone: UNSURE };
}

function overall(p: WebcamPerson) {
  if (!p.employee_id) return { text: "Não identificada: sem avaliação", tone: UNSURE, stroke: "#f59e0b" };
  if (p.overall_status === "COMPLIANT") return { text: "Conforme", tone: OK, stroke: "#10b981" };
  if (p.overall_status === "NON_COMPLIANT") return { text: "Fora da regra", tone: BAD, stroke: "#f43f5e" };
  return { text: "Indeterminado", tone: UNSURE, stroke: "#f59e0b" };
}

function cameraError(e: unknown): string {
  const name = e instanceof DOMException ? e.name : "";
  if (name === "NotAllowedError") return "O navegador bloqueou a câmera. Libere no cadeado ao lado do endereço e tente de novo.";
  if (name === "NotFoundError") return "Nenhuma câmera encontrada neste computador.";
  if (name === "NotReadableError") return "A câmera está em uso por outro programa. Feche-o e tente de novo.";
  return "Não foi possível abrir a câmera. Abra o sistema por http://localhost:3000.";
}

/** Captura a webcam, envia um quadro por vez e desenha o resultado. Nenhum quadro é guardado no front. */
export function WebcamMonitor({ available, incidentsLinked }: { available: boolean; incidentsLinked: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const [state, setState] = useState<"off" | "opening" | "on">("off");
  const [result, setResult] = useState<WebcamResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [incidents, setIncidents] = useState<string[]>([]);

  const stop = useCallback(() => {
    stopRef.current?.();
    stopRef.current = null;
    setState("off");
    setResult(null);
  }, []);
  useEffect(() => () => { stopRef.current?.(); stopRef.current = null; }, []);

  async function start() {
    const abort = new AbortController();
    let stream: MediaStream | null = null;
    let timer = 0;
    stopRef.current = () => {
      abort.abort();
      window.clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
    setError(null);
    setIncidents([]);
    setState("opening");
    try {
      if (!navigator.mediaDevices) throw new Error("sem câmera");
      stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      // Saiu da tela enquanto o navegador pedia permissão: não deixa a câmera ligada.
      if (abort.signal.aborted) return stream.getTracks().forEach((t) => t.stop());
      const el = video.current!;
      el.srcObject = stream;
      await el.play();
    } catch (e) {
      if (abort.signal.aborted) return;
      stop();
      setError(cameraError(e));
      return;
    }
    setState("on");

    const canvas = document.createElement("canvas");
    const tick = async () => {
      const el = video.current;
      if (abort.signal.aborted || !el) return;
      let wait = PAUSE_MS;
      try {
        if (el.videoWidth > 0) {
          canvas.width = FRAME_WIDTH;
          canvas.height = Math.round((FRAME_WIDTH * el.videoHeight) / el.videoWidth);
          canvas.getContext("2d")!.drawImage(el, 0, 0, canvas.width, canvas.height);
          const r = await webcamService.send(canvas.toDataURL("image/jpeg", 0.85).split(",")[1], abort.signal);
          if (abort.signal.aborted) return;
          setResult(r);
          setError(null);
          const opened = r.persons.flatMap((p) => p.incidents).filter((i) => i.action !== "RESOLVED").map((i) => i.incident_id);
          if (opened.length) setIncidents((prev) => [...new Set([...prev, ...opened])]);
        }
      } catch (e) {
        if (abort.signal.aborted) return;
        // Sem resposta não há avaliação: apaga o resultado antigo em vez de deixá-lo parecer atual.
        setResult(null);
        setError(e instanceof Error ? e.message : "Falha ao analisar a imagem.");
        wait = RETRY_MS;
      }
      timer = window.setTimeout(tick, wait);
    };
    void tick();
  }

  const persons = result?.persons ?? [];
  // Serviço com falha não pode parecer "pessoa sem avaliação": avisa quem está fora do ar.
  const down = Object.entries(result?.services ?? {}).filter(([, s]) => s === "ERROR").map(([name]) => SERVICE_LABEL[name] ?? name);

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <Tray>
        <Card className="p-3">
          <div className="relative overflow-hidden rounded-2xl bg-black">
            <video ref={video} muted playsInline aria-label="Imagem da webcam" className={cn("block h-auto w-full", state !== "on" && "aspect-video")} />
            {state !== "on" && (
              <div className="absolute inset-0 flex items-center justify-center text-[13px] text-white/60">
                {state === "opening" ? "Abrindo a câmera…" : "Câmera desligada"}
              </div>
            )}
            {result && (
              <svg viewBox={`0 0 ${result.width} ${result.height}`} className="absolute inset-0 h-full w-full" aria-hidden>
                {persons.map((p) => p.bbox && (
                  <g key={p.track_id}>
                    <rect x={p.bbox[0]} y={p.bbox[1]} width={p.bbox[2] - p.bbox[0]} height={p.bbox[3] - p.bbox[1]} fill="none" stroke={overall(p).stroke} strokeWidth={3} rx={4} />
                    <text x={p.bbox[0] + 8} y={p.bbox[1] + 22} fill="#fff" fontSize={16} style={{ paintOrder: "stroke", stroke: "#000", strokeWidth: 3 }}>{overall(p).text}</text>
                  </g>
                ))}
              </svg>
            )}
          </div>
        </Card>
      </Tray>

      <div className="flex flex-col gap-3">
        <Tray>
          <Card className="gap-3 p-4">
            {!available && <FormMessage tone="info">A câmera não está ligada ao sistema. Defina EPI_CAMERA_URL no .env.local e rode o start_demo.py.</FormMessage>}
            {state === "off"
              ? <Button icon={<Video className="size-4" />} disabled={!available} onClick={start}>Ligar webcam</Button>
              : <Button variant="secondary" icon={<VideoOff className="size-4" />} onClick={stop}>Desligar webcam</Button>}
            {error && <FormMessage tone="error">{error}</FormMessage>}
            {down.length > 0 && <FormMessage tone="error">Sem resposta de: {down.join(", ")}. A avaliação está incompleta.</FormMessage>}
            {result && <MetaLabel>Regra usada: {SECTORS[result.area] ?? result.area}</MetaLabel>}
          </Card>
        </Tray>

        {state === "on" && (
          <Tray>
            <Card className="gap-3 p-4">
              <MicroLabel>Pessoas na imagem · {persons.length}</MicroLabel>
              {!result && !error && <p className="text-[13px] text-muted-foreground">Analisando a primeira imagem…</p>}
              {result && persons.length === 0 && <p className="text-[13px] text-muted-foreground">Ninguém na imagem.</p>}
              {persons.map((p) => (
                <div key={p.track_id} className="rounded-xl bg-background px-3 py-2.5 shadow-soft-sm">
                  <p className="text-[13px] font-medium">{!p.employee_id ? "Pessoa não identificada" : result?.demo_identity ? "Funcionário de demonstração" : p.employee_id}</p>
                  <p className={cn("text-[13px]", overall(p).tone)}>{overall(p).text}</p>
                  <ul className="mt-2 flex flex-col gap-1">
                    {EPIS.map(([key, name]) => {
                      const s = ppeLabel(p.ppe[key]?.status);
                      return <li key={key} className="flex justify-between text-[13px]"><span>{name}</span><span className={s.tone}>{s.text}</span></li>;
                    })}
                  </ul>
                </div>
              ))}
            </Card>
          </Tray>
        )}

        {incidents.length > 0 && (
          <Tray>
            <Card className="gap-3 p-4">
              <MicroLabel>Incidentes desta sessão</MicroLabel>
              <ul className="flex flex-col gap-1 font-mono text-[13px]">{incidents.map((i) => <li key={i}>{i}</li>)}</ul>
              {incidentsLinked && <ButtonLink href="/epi" variant="secondary" size="sm" arrow="right">Abrir em EPI</ButtonLink>}
            </Card>
          </Tray>
        )}
        <p className="px-1 text-[11px] leading-snug text-muted-foreground">O incidente abre depois de 3 segundos seguidos sem o EPI. Use somente com pessoas que autorizaram.</p>
      </div>
    </div>
  );
}
