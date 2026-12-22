import type { ReactNode } from "react";
import type { AreaLevel, Severity } from "@/types/domain";
import { cn } from "@/lib/utils";

export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  const colored = !!className && /(^|\s)(dark:)?text-/.test(className);
  return (
    <span
      className={cn(
        "font-pixel inline-flex items-center rounded-md border border-border/80 px-1.5 py-0.5 text-[10px] lowercase transition-colors duration-150 group-hover:border-foreground/20",
        !colored && "text-muted-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}

const SEVERITY: Record<Severity, { label: string; cls: string }> = {
  critico: { label: "Crítico", cls: "text-rose-700 dark:text-rose-400" },
  atencao: { label: "Atenção", cls: "text-amber-700 dark:text-amber-400" },
  info: { label: "Info", cls: "text-muted-foreground" },
};

/** Status semântico: cor só no texto (regra da skill). */
export function SeverityLabel({ severity, className }: { severity: Severity; className?: string }) {
  const s = SEVERITY[severity];
  return <span className={cn("font-pixel text-[10px] font-medium tracking-wider uppercase", s.cls, className)}>{s.label}</span>;
}

export function SeverityDot({ severity, pulse }: { severity: Severity; pulse?: boolean }) {
  const color = severity === "critico" ? "bg-rose-400" : severity === "atencao" ? "bg-amber-400" : "bg-muted-foreground";
  return <span aria-hidden className={cn("inline-block size-1.5 rounded-full", color, pulse && "animate-pulse-soft")} />;
}

/** Selo de canto do card (INT/ADV do Cult UI → severidade aqui). */
export function CornerTab({ severity, children }: { severity: Severity; children: ReactNode }) {
  return (
    <span
      className={cn(
        "font-pixel absolute top-0 right-0 z-10 rounded-bl-md border-b border-l border-border/80 bg-background/95 px-2 py-1 text-[10px] font-medium tracking-wider uppercase backdrop-blur-sm",
        SEVERITY[severity].cls,
      )}
    >
      {children}
    </span>
  );
}

const LEVEL: Record<AreaLevel, string> = {
  livre: "text-muted-foreground",
  controlado: "text-sky-700 dark:text-sky-300",
  restrito: "text-rose-700 dark:text-rose-400",
};

export function LevelLabel({ level }: { level: AreaLevel }) {
  return <span className={cn("font-pixel text-[10px] tracking-wider uppercase", LEVEL[level])}>{level}</span>;
}

export function NewBadge({ children = "novo" }: { children?: ReactNode }) {
  return (
    <span className="font-pixel shrink-0 rounded-md border border-foreground/15 px-1 py-px text-[10px] leading-none text-foreground lowercase">
      {children}
    </span>
  );
}

export function CountBadge({ value, tone = "default" }: { value: number; tone?: "default" | "alert" }) {
  if (value <= 0) return null;
  return (
    <span
      className={cn(
        "font-pixel inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] leading-none",
        tone === "alert" ? "bg-rose-500 text-white" : "border border-border/80 text-muted-foreground",
      )}
    >
      {value}
    </span>
  );
}

export function StatusPill({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <span className="inline-flex h-7 items-center gap-2 rounded-full bg-muted/55 pr-3 pl-2.5 text-[13px] shadow-soft-sm">
      <span className={cn("size-1.5 rounded-full", ok ? "bg-emerald-400" : "bg-amber-400")} aria-hidden />
      {children}
    </span>
  );
}
