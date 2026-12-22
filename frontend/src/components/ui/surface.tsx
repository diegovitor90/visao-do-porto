import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Bandeja (tray): agrupa cards. Raio 24 = card 16 + padding 8. */
export function Tray({ className, ...rest }: ComponentProps<"div">) {
  return <div className={cn("corner-squircle w-full rounded-[1.5rem] bg-background p-2 shadow-soft", className)} {...rest} />;
}

/** Card padrão (dark: bg-muted). */
export function Card({ className, interactive, ...rest }: ComponentProps<"div"> & { interactive?: boolean }) {
  return (
    <div
      className={cn(
        "corner-squircle relative flex flex-col overflow-hidden rounded-2xl bg-muted shadow-soft",
        interactive && "transition-shadow duration-150 hover:shadow-soft-md",
        className,
      )}
      {...rest}
    />
  );
}

/** Cabeçalho interno de card: título + ação à direita. */
export function CardHeader({ title, label, action }: { title: ReactNode; label?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 px-4 pt-4 pb-3">
      <div className="min-w-0">
        {label && <p className="font-pixel mb-1 text-[10px] tracking-wider text-muted-foreground uppercase">{label}</p>}
        <h3 className="truncate text-sm leading-tight font-medium tracking-tight">{title}</h3>
      </div>
      {action}
    </div>
  );
}

/** Rodapé com divisória (padrão "COMPONENTE ... VER →" da skill). */
export function CardFooter({ left, right }: { left?: ReactNode; right?: ReactNode }) {
  return (
    <div className="mx-4 mt-auto flex min-h-7 items-center justify-between border-t border-border/80 py-2.5">
      <span className="font-pixel text-[10px] tracking-wider text-muted-foreground uppercase">{left}</span>
      <span className="font-pixel flex items-center gap-1 text-[10px] tracking-wider text-muted-foreground uppercase transition-colors duration-150 group-hover:text-foreground">
        {right}
      </span>
    </div>
  );
}

/** Frame grande (preview, mapa, vídeo). */
export function Frame({ className, ...rest }: ComponentProps<"div">) {
  return <div className={cn("corner-squircle relative overflow-hidden rounded-[1.5rem] bg-background shadow-soft", className)} {...rest} />;
}
