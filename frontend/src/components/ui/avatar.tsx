import { cn, initials } from "@/lib/utils";

/** Avatar gerado (o mock não tem fotos reais). Na integração, troque por <img> da foto cadastrada. */
export function Avatar({ name, hue, size = 36, className }: { name: string; hue: number; size?: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full font-medium text-white/90", className)}
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.36),
        background: `linear-gradient(140deg, hsl(${hue} 35% 38%), hsl(${(hue + 40) % 360} 30% 22%))`,
      }}
    >
      {initials(name)}
    </span>
  );
}

/** Placeholder de foto/frame facial (rosto capturado x cadastro). */
export function FacePlaceholder({ name, hue, label, className, blurred }: { name: string; hue: number; label: string; className?: string; blurred?: boolean }) {
  return (
    <figure className={cn("corner-squircle relative overflow-hidden rounded-2xl bg-muted shadow-soft", className)}>
      <div
        className="flex aspect-[4/5] items-center justify-center"
        style={{ background: `radial-gradient(circle at 50% 40%, hsl(${hue} 25% 26%), #0b0b0b 70%)` }}
      >
        <svg viewBox="0 0 100 120" className={cn("h-3/5 opacity-70", blurred && "blur-md")} aria-hidden>
          <ellipse cx="50" cy="45" rx="22" ry="27" fill="rgb(255 255 255 / 0.18)" />
          <path d="M14 118c4-26 18-38 36-38s32 12 36 38" fill="rgb(255 255 255 / 0.12)" />
        </svg>
        <span className="absolute inset-x-[22%] top-[14%] bottom-[36%] rounded-md border border-emerald-300/60" aria-hidden />
        {blurred && (
          <span className="font-pixel absolute bottom-2 left-1/2 -translate-x-1/2 rounded-md bg-black/60 px-1.5 py-0.5 text-[9px] tracking-wider text-white/80 uppercase">
            Rosto borrado · LGPD
          </span>
        )}
      </div>
      <figcaption className="flex items-center justify-between border-t border-border/80 px-3 py-2">
        <span className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">{label}</span>
        <span className="truncate text-xs font-medium">{name}</span>
      </figcaption>
    </figure>
  );
}
