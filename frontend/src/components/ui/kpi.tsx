import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Kpi({ label, value, hint, tone = "default" }: { label: string; value: ReactNode; hint?: ReactNode; tone?: "default" | "alert" }) {
  return (
    <div className="corner-squircle flex flex-col gap-3 rounded-2xl bg-muted p-4 shadow-soft">
      <span className="font-pixel text-[10px] tracking-wider text-muted-foreground uppercase">{label}</span>
      <span className={cn("text-3xl leading-none font-[450] tracking-[-0.05em] tabular-nums", tone === "alert" && "text-rose-700 dark:text-rose-400")}>{value}</span>
      {hint && <span className="text-xs font-light text-muted-foreground">{hint}</span>}
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-1 px-6 py-12 text-center">
      <p className="text-sm font-medium">{title}</p>
      {children && <p className="max-w-sm text-xs font-light text-muted-foreground">{children}</p>}
    </div>
  );
}
