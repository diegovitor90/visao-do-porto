import type { Metadata } from "next";
import { CheckCircle2, CircleDashed, XCircle } from "lucide-react";
import { requireSession } from "@/lib/auth/server";
import { BACKENDS, BACKEND_NAMES, isReal } from "@/lib/backend/registry";
import { ping } from "@/services/backend";
import { Card, Tray } from "@/components/ui/surface";
import { MetaLabel, PageHeader, PixelPhrase } from "@/components/ui/typography";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Serviços" };

/** Saúde de cada backend. Os endereços não aparecem (ficam só no servidor). */
export default async function ServicesPage() {
  await requireSession("system:status");
  const rows = await Promise.all(
    BACKEND_NAMES.map(async (name) => ({ name, real: isReal(name), res: isReal(name) ? await ping(name) : null })),
  );
  const on = rows.filter((r) => r.res?.ok).length;
  return (
    <>
      <PageHeader
        eyebrow="Sistema"
        title={<>Status dos <PixelPhrase>serviços</PixelPhrase></>}
        lead={[`${on} de ${rows.filter((r) => r.real).length} serviços ligados respondendo.`, "Serviço não configurado usa os dados de teste. Configure em frontend/.env.local."]}
      />
      <Tray className="grid gap-2 md:grid-cols-2">
        {rows.map((r) => (
          <Card key={r.name} className="flex-row items-center gap-3 p-4">
            {!r.real ? <CircleDashed className="size-5 text-muted-foreground" /> : r.res?.ok ? <CheckCircle2 className="size-5 text-emerald-600 dark:text-emerald-400" /> : <XCircle className="size-5 text-rose-600 dark:text-rose-400" />}
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-medium">{BACKENDS[r.name].label}</p>
              <MetaLabel>{BACKENDS[r.name].env}</MetaLabel>
            </div>
            <span className={cn("text-right text-[12px]", r.res?.ok ? "text-emerald-700 dark:text-emerald-400" : r.real ? "text-rose-700 dark:text-rose-400" : "text-muted-foreground")}>
              {!r.real ? "dados de teste" : r.res?.ok ? `no ar · ${r.res.ms} ms` : r.res?.detail}
            </span>
          </Card>
        ))}
      </Tray>
    </>
  );
}
