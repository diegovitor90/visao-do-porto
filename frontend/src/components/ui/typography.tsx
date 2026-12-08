import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Se o chamador já passou uma cor de texto, a cor padrão (muted) sai para não brigar no CSS. */
const HAS_COLOR = /(^|\s)(dark:)?text-(rose|emerald|amber|sky|white|black|brand|foreground|primary|muted)/;
const tone = (className?: string) => (className && HAS_COLOR.test(className) ? "" : "text-muted-foreground");

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("font-pixel text-xs tracking-widest uppercase", tone(className), className)}>{children}</p>;
}

export function MicroLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("font-pixel text-[10px] tracking-wider uppercase", tone(className), className)}>{children}</span>;
}

export function MetaLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("font-mono text-[10px] tracking-wider uppercase", tone(className), className)}>{children}</span>;
}

export function PixelPhrase({ children }: { children: ReactNode }) {
  return (
    <span data-slot="pixel-phrase" className="font-pixel tracking-[-0.02em] text-highlight">
      {children}
    </span>
  );
}

/**
 * Cabeçalho de página/seção: eyebrow pixel, título 450 com tracking -0.06em,
 * lead em dois tons com recuo óptico, ação à direita alinhada à base.
 */
export function PageHeader({
  eyebrow,
  title,
  lead,
  actions,
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: [string, string?];
  actions?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="flex max-w-2xl flex-col items-start">
        <Eyebrow className="mb-4">{eyebrow}</Eyebrow>
        <h1 className="text-3xl leading-[1.05] font-[450] tracking-[-0.06em] text-balance lg:text-[2.5rem]">{title}</h1>
        {lead && (
          <p className="ms-0.5 mt-3 max-w-2xl text-base tracking-tight text-balance md:ms-1">
            <span className="font-medium text-foreground">{lead[0]}</span>
            {lead[1] && <span className="font-normal text-foreground/55"> {lead[1]}</span>}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function SectionTitle({ label, title, action }: { label: string; title: string; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-4 px-1">
      <div>
        <MicroLabel>{label}</MicroLabel>
        <h2 className="mt-1 text-lg leading-tight font-[450] tracking-[-0.04em]">{title}</h2>
      </div>
      {action}
    </div>
  );
}
