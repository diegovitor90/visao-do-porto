import Link from "next/link";
import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { loadBase } from "@/services/loaders";
import { alertsService } from "@/services/monitoring.service";
import { MobileHeader } from "@/components/mobile/mobile-header";
import { SeverityDot, SeverityLabel } from "@/components/ui/badges";
import { Eyebrow } from "@/components/ui/typography";
import { ALERT_STATUS_LABEL, ALERT_TYPE_LABEL } from "@/lib/labels";
import { cn, relative } from "@/lib/utils";

export const metadata: Metadata = { title: "Alertas" };

export default async function MobileAlerts() {
  await requireSession("mobile:use");
  const [{ lookups }, alerts] = await Promise.all([loadBase(), alertsService.list()]);
  const now = Date.now();
  const list = alerts
    .filter((a) => a.type !== "camera_offline")
    .sort((a, b) => Number(a.status === "resolvido") - Number(b.status === "resolvido") || b.at.localeCompare(a.at));
  return (
    <>
      <MobileHeader />
      <div className="px-4 pt-6">
        <Eyebrow className="mb-2">Alertas</Eyebrow>
        <h1 className="mb-5 text-[1.75rem] leading-tight font-[450] tracking-[-0.05em]">Recebidos</h1>
        <ul className="flex flex-col gap-2">
          {list.map((a) => (
            <li key={a.id}>
              <Link
                href={`/m/alertas/${a.id}`}
                className={cn("flex items-center gap-3 rounded-2xl bg-muted p-4 shadow-soft active:scale-[0.99]", a.status === "resolvido" && "opacity-60")}
              >
                <SeverityDot severity={a.severity} pulse={a.severity === "critico" && a.status === "aberto"} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <SeverityLabel severity={a.severity} />
                    <span className="truncate text-sm font-medium">{ALERT_TYPE_LABEL[a.type]}</span>
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {lookups.areas[a.areaId]?.name} · {ALERT_STATUS_LABEL[a.status]}
                  </span>
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">{relative(a.at, now)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
