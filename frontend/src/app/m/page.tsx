import Link from "next/link";
import { ChevronRight, HardHat, ScanLine } from "lucide-react";
import { requireSession } from "@/lib/auth/server";
import { loadBase } from "@/services/loaders";
import { alertsService } from "@/services/monitoring.service";
import { requestsService } from "@/services/requests.service";
import { epiIncidentsService } from "@/services/epi/epi.service";
import { can } from "@/lib/auth/permissions";
import { missingSummary } from "@/components/epi/epi-ui";
import { MobileHeader } from "@/components/mobile/mobile-header";
import { SeverityDot, SeverityLabel } from "@/components/ui/badges";
import { Eyebrow, MicroLabel, PixelPhrase } from "@/components/ui/typography";
import { ALERT_TYPE_LABEL } from "@/lib/labels";
import { cn, fmt, relative } from "@/lib/utils";

const TONE = { pendente: "text-amber-700 dark:text-amber-400", aprovada: "text-emerald-700 dark:text-emerald-400", negada: "text-rose-700 dark:text-rose-400" } as const;

export default async function MobileHome() {
  const s = await requireSession("mobile:use");
  const showEpi = can(s.role, "epi:view");
  const [{ lookups }, alerts, requests, incidents] = await Promise.all([
    loadBase(),
    alertsService.list(),
    requestsService.list(),
    showEpi ? epiIncidentsService.list() : Promise.resolve([]),
  ]);
  const epiOpen = incidents.filter((i) => i.status !== "resolvido" && i.kind === "epi").slice(0, 3);
  const now = Date.now();
  const open = alerts
    .filter((a) => a.status !== "resolvido" && a.type !== "camera_offline")
    .sort((a, b) => (a.severity === "critico" ? -1 : 1) - (b.severity === "critico" ? -1 : 1));
  const mine = requests.filter((r) => r.requestedById === s.sub).slice(0, 3);

  return (
    <>
      <MobileHeader />
      <div className="flex flex-col gap-6 px-4 pt-6">
        <div>
          <Eyebrow className="mb-2">Turno em andamento</Eyebrow>
          <h1 className="text-[1.75rem] leading-tight font-[450] tracking-[-0.05em]">
            Olá, {s.name.split(" ")[0]}. <PixelPhrase>{open.length}</PixelPhrase> alerta{open.length === 1 ? "" : "s"} ativo{open.length === 1 ? "" : "s"}
          </h1>
        </div>

        <Link
          href="/m/verificar"
          className="corner-squircle flex items-center gap-4 rounded-[1.5rem] bg-primary p-5 text-primary-foreground shadow-soft-md outline-none active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-white/15">
            <ScanLine className="size-6" />
          </span>
          <span className="flex-1">
            <span className="block text-lg font-medium tracking-tight">Verificar acesso</span>
            <span className="block text-sm text-white/75">Escaneie o QR do colete ou busque o nome</span>
          </span>
          <ChevronRight className="size-5 text-white/70" />
        </Link>

        <section>
          <div className="mb-2 flex items-center justify-between px-1">
            <MicroLabel>Alertas perto de você</MicroLabel>
            <Link href="/m/alertas" className="text-xs text-muted-foreground">Ver todos</Link>
          </div>
          <ul className="flex flex-col gap-2">
            {open.slice(0, 3).map((a) => (
              <li key={a.id}>
                <Link
                  href={`/m/alertas/${a.id}`}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl bg-muted p-4 shadow-soft active:scale-[0.99]",
                    a.severity === "critico" && "shadow-[0_0_0_1px_rgb(244_63_94/0.4)]",
                  )}
                >
                  <SeverityDot severity={a.severity} pulse={a.severity === "critico"} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <SeverityLabel severity={a.severity} />
                      <span className="truncate text-sm font-medium">{ALERT_TYPE_LABEL[a.type]}</span>
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {lookups.areas[a.areaId]?.name} · {a.personId ? lookups.people[a.personId]?.name : a.qrCode}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">{relative(a.at, now)}</span>
                </Link>
              </li>
            ))}
            {open.length === 0 && <li className="rounded-2xl bg-muted p-4 text-sm text-muted-foreground">Nenhum alerta ativo.</li>}
          </ul>
        </section>

        {showEpi && (
          <section>
            <div className="mb-2 flex items-center justify-between px-1">
              <MicroLabel>EPI · ocorrências abertas</MicroLabel>
              {can(s.role, "epi:reason") && <Link href="/m/motivo" className="text-xs text-muted-foreground">Registrar motivo</Link>}
            </div>
            <ul className="flex flex-col gap-2">
              {epiOpen.map((i) => (
                <li key={i.id}>
                  <Link href={`/m/motivo?incidente=${i.id}`} className="flex items-center gap-3 rounded-2xl bg-muted p-4 shadow-soft active:scale-[0.99]">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/15">
                      <HardHat className="size-4 text-amber-700 dark:text-amber-300" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{missingSummary(i.checks)}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {lookups.areas[i.areaId]?.name} · {i.personId ? lookups.people[i.personId]?.name : "anônimo"} · {i.occurrences}×
                      </span>
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">{relative(i.lastAt, now)}</span>
                  </Link>
                </li>
              ))}
              {epiOpen.length === 0 && <li className="rounded-2xl bg-muted p-4 text-sm text-muted-foreground">Nenhuma ocorrência de EPI aberta.</li>}
            </ul>
          </section>
        )}

        <section>
          <div className="mb-2 flex items-center justify-between px-1">
            <MicroLabel>Minhas solicitações</MicroLabel>
            <Link href="/m/solicitacoes" className="text-xs text-muted-foreground">Ver todas</Link>
          </div>
          <ul className="flex flex-col gap-2">
            {mine.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 rounded-2xl bg-muted p-4 shadow-soft">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{lookups.people[r.personId]?.name} → {lookups.areas[r.areaId]?.name}</span>
                  <span className="block font-mono text-[11px] text-muted-foreground">{fmt.dateTime(r.from)}</span>
                </span>
                <MicroLabel className={TONE[r.status]}>{r.status}</MicroLabel>
              </li>
            ))}
            {mine.length === 0 && <li className="rounded-2xl bg-muted p-4 text-sm text-muted-foreground">Você ainda não fez pedidos.</li>}
          </ul>
        </section>
      </div>
    </>
  );
}
