import type { ReactNode } from "react";
import { FlaskConical } from "lucide-react";
import type { EpiCheck, EpiState } from "@/types/epi";
import { SegmentedLinks } from "@/components/ui/tabs";
import { EPI_LABEL, EPI_STATE_HINT, EPI_STATE_LABEL, EPI_STATE_TONE } from "@/lib/epi-labels";
import { cn } from "@/lib/utils";

/** Abas da área de EPI. Itens sem permissão não aparecem. */
export function EpiTabs({ current, canTrackers }: { current: string; canTrackers: boolean }) {
  const items = [
    { href: "/epi", label: "Incidentes" },
    { href: "/epi/eventos", label: "Eventos da câmera" },
    { href: "/epi/requisitos", label: "Requisitos" },
    ...(canTrackers ? [{ href: "/epi/rastreadores", label: "Rastreadores" }] : []),
    { href: "/epi/motivos", label: "Motivos de retirada" },
  ];
  return (
    <div className="mb-6 overflow-x-auto no-scrollbar">
      <SegmentedLinks items={items} current={current} />
    </div>
  );
}

export function StateTag({ state, className }: { state: EpiState; className?: string }) {
  return (
    <span title={EPI_STATE_HINT[state]} className={cn("font-pixel text-[10px] tracking-wider uppercase", EPI_STATE_TONE[state], className)}>
      {EPI_STATE_LABEL[state]}
    </span>
  );
}

/** Lista de EPIs verificados, com a diferença entre ausente e não visível explícita. */
export function EpiCheckList({ checks, compact }: { checks: EpiCheck[]; compact?: boolean }) {
  if (checks.length === 0) return <p className="text-[13px] text-muted-foreground">Sem leitura de EPI nesta ocorrência.</p>;
  return (
    <ul className={cn("flex flex-col", compact ? "gap-1" : "gap-1.5")}>
      {checks.map((c) => (
        <li key={c.item} className={cn("flex items-center justify-between gap-3 rounded-xl bg-muted shadow-soft-sm", compact ? "px-3 py-1.5" : "px-4 py-2.5")}>
          <span className="text-[13px]">{EPI_LABEL[c.item]}</span>
          <span className="flex items-center gap-3">
            <span className="font-mono text-[11px] tabular-nums text-muted-foreground">{c.confidence}%</span>
            <StateTag state={c.state} />
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Resumo curto: "Capacete ausente · Óculos não visível". */
export function missingSummary(checks: EpiCheck[]): string {
  const bad = checks.filter((c) => c.state !== "ok");
  if (bad.length === 0) return "—";
  return bad.map((c) => `${EPI_LABEL[c.item]} ${EPI_STATE_LABEL[c.state].toLowerCase()}`).join(" · ");
}

export function SimulatedBanner({ children }: { children: ReactNode }) {
  return (
    <div role="note" className="mb-6 flex items-start gap-3 rounded-2xl bg-amber-400/10 px-4 py-3 shadow-[0_0_0_1px_rgb(251_191_36/0.35)]">
      <FlaskConical className="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-300" />
      <p className="text-[13px] text-amber-900 dark:text-amber-100">{children}</p>
    </div>
  );
}

export function PrivacyNote({ anonymous }: { anonymous: boolean }) {
  if (!anonymous) return null;
  return (
    <p className="mb-4 px-1 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
      Modo anônimo ativo · identidade aparece só em caso grave e persistente
    </p>
  );
}
