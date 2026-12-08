import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { loadBase } from "@/services/loaders";
import { alertsService } from "@/services/monitoring.service";
import { MobileHeader } from "@/components/mobile/mobile-header";
import { FacePlaceholder } from "@/components/ui/avatar";
import { SeverityLabel } from "@/components/ui/badges";
import { MetaLabel, MicroLabel } from "@/components/ui/typography";
import { ALERT_TYPE_LABEL } from "@/lib/labels";
import { cn, fmt, relative } from "@/lib/utils";
import { AlertActions } from "./alert-actions";

export const metadata: Metadata = { title: "Alerta" };

export default async function MobileAlertPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSession("mobile:use");
  const { id } = await params;
  const [{ lookups }, alerts] = await Promise.all([loadBase(), alertsService.list()]);
  const alert = alerts.find((a) => a.id === id);
  if (!alert) notFound();
  const person = alert.personId ? lookups.people[alert.personId] : null;
  const qrOwner = alert.qrOwnerId ? lookups.people[alert.qrOwnerId] : null;

  return (
    <>
      <MobileHeader back={{ href: "/m/alertas", label: "Alertas" }} />
      <div className="flex flex-col gap-4 px-4 pt-5">
        <div className={cn("rounded-[1.5rem] p-5 shadow-soft", alert.severity === "critico" ? "bg-rose-500/12 shadow-[0_0_0_1px_rgb(244_63_94/0.4)]" : "bg-amber-400/10")}>
          <SeverityLabel severity={alert.severity} />
          <h1 className="mt-1 text-2xl font-[450] tracking-[-0.04em]">{ALERT_TYPE_LABEL[alert.type]}</h1>
          <p className="mt-1 text-sm text-foreground/70">
            {lookups.areas[alert.areaId]?.name} · {fmt.time(alert.at)} · {relative(alert.at, Date.now())}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <FacePlaceholder name={person?.name ?? "Desconhecido"} hue={person?.hue ?? 40} label="Câmera" />
          <FacePlaceholder name={(person ?? qrOwner)?.name ?? "Sem cadastro"} hue={(person ?? qrOwner)?.hue ?? 0} label={person ? "Cadastro" : "Dono do QR"} />
        </div>

        <div className="rounded-2xl bg-muted p-4 shadow-soft">
          <MicroLabel className="text-rose-700 dark:text-rose-300">Regra violada</MicroLabel>
          <p className="mt-1 text-sm font-medium">{alert.ruleSummary}</p>
          {alert.allowedSummary && <p className="mt-1 text-xs text-muted-foreground">{alert.allowedSummary}</p>}
          <div className="mt-3 flex justify-between border-t border-border/60 pt-3">
            <MetaLabel>{lookups.cameras[alert.cameraId]?.code}</MetaLabel>
            <MetaLabel>{alert.qrCode ?? "sem QR"}</MetaLabel>
          </div>
        </div>

        <AlertActions alertId={alert.id} initialStatus={alert.status} />
      </div>
    </>
  );
}
