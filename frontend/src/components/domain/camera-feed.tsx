import type { Camera } from "@/types/domain";
import { cn } from "@/lib/utils";

export interface Detection {
  label: string;
  similarity: number | null;
  tone: "ok" | "alerta" | "desconhecido";
}

/**
 * Vídeo simulado da câmera (o mock não tem stream).
 * Na integração: trocar o miolo por <video> alimentado via WebRTC/HLS do gateway de vídeo
 * (nunca expor a URL RTSP no navegador).
 */
export function CameraFeed({
  camera,
  areaName,
  detection,
  size = "sm",
  alert,
  className,
}: {
  camera: Pick<Camera, "id" | "code" | "name" | "status" | "fps">;
  areaName?: string;
  detection?: Detection | null;
  size?: "sm" | "lg";
  alert?: boolean;
  className?: string;
}) {
  const offline = camera.status === "offline";
  const seed = Number(camera.id.replace(/\D/g, "")) || 1;
  const tone =
    detection?.tone === "alerta"
      ? "border-rose-400 text-rose-200"
      : detection?.tone === "desconhecido"
        ? "border-amber-300 text-amber-100"
        : "border-emerald-300/80 text-emerald-100";

  return (
    <div
      className={cn(
        "corner-squircle relative aspect-video w-full overflow-hidden rounded-2xl bg-[#0b0b0b] shadow-soft",
        alert && "ring-2 ring-rose-400/80",
        className,
      )}
    >
      {!offline ? (
        <>
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background: `radial-gradient(120% 90% at ${30 + (seed % 5) * 10}% 20%, hsl(${200 + (seed % 7) * 8} 12% 18%), #070707 70%)`,
            }}
          />
          <svg aria-hidden viewBox="0 0 160 90" preserveAspectRatio="none" className="absolute inset-0 h-full w-full opacity-40">
            {[...Array(7)].map((_, i) => (
              <line key={i} x1={80} y1={38} x2={-40 + i * 40} y2={90} stroke="rgb(255 255 255 / 0.12)" strokeWidth="0.3" />
            ))}
            {[46, 54, 66, 82].map((y) => (
              <line key={y} x1={0} y1={y} x2={160} y2={y} stroke="rgb(255 255 255 / 0.08)" strokeWidth="0.3" />
            ))}
            <rect x={10 + (seed % 4) * 20} y={30} width={22} height={24} fill="rgb(255 255 255 / 0.05)" />
          </svg>
          {detection && (
            <div className="absolute top-[22%] left-[44%] h-[46%] w-[16%]">
              <svg aria-hidden viewBox="0 0 40 70" className="h-full w-full opacity-60">
                <ellipse cx="20" cy="16" rx="9" ry="11" fill="rgb(255 255 255 / 0.25)" />
                <path d="M3 70c1-20 8-30 17-30s16 10 17 30" fill="rgb(255 255 255 / 0.16)" />
              </svg>
              <span className={cn("absolute top-[2%] left-[18%] h-[36%] w-[64%] rounded-[3px] border-2", tone.split(" ")[0])} aria-hidden />
              <span
                className={cn(
                  "font-mono absolute -top-6 left-1/2 -translate-x-1/2 rounded bg-black/70 px-1.5 py-0.5 whitespace-nowrap",
                  size === "lg" ? "text-xs" : "text-[10px]",
                  tone.split(" ")[1],
                )}
              >
                {detection.label}
                {detection.similarity !== null && ` · ${detection.similarity}%`}
              </span>
            </div>
          )}
          <span aria-hidden className="animate-scan absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-transparent via-white/[0.03] to-transparent" />
        </>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-[repeating-linear-gradient(45deg,#111_0_6px,#0c0c0c_6px_12px)]">
          <span className="font-pixel text-xs tracking-widest text-muted-foreground uppercase">Sem sinal</span>
        </div>
      )}

      <div className="absolute inset-x-0 top-0 flex items-start justify-between p-2.5">
        <div className="min-w-0 rounded-md bg-black/55 px-2 py-1 backdrop-blur-sm">
          <p className={cn("font-mono tracking-wider text-white/90 uppercase", size === "lg" ? "text-xs" : "text-[10px]")}>{camera.code}</p>
          <p className={cn("truncate text-white/70", size === "lg" ? "text-xs" : "text-[10px]")}>{areaName ?? camera.name}</p>
        </div>
        <span className="flex items-center gap-1.5 rounded-md bg-black/55 px-2 py-1 backdrop-blur-sm">
          <span className={cn("size-1.5 rounded-full", offline ? "bg-zinc-500" : alert ? "animate-pulse-soft bg-rose-400" : "animate-pulse-soft bg-emerald-400")} aria-hidden />
          <span className="font-mono text-[10px] tracking-wider text-white/80 uppercase">{offline ? "offline" : alert ? "alerta" : `rec · ${camera.fps}fps`}</span>
        </span>
      </div>
    </div>
  );
}
