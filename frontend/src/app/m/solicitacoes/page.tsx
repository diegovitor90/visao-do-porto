import Link from "next/link";
import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { requireSession } from "@/lib/auth/server";
import { loadBase } from "@/services/loaders";
import { requestsService } from "@/services/requests.service";
import { MobileHeader } from "@/components/mobile/mobile-header";
import { Eyebrow, MicroLabel } from "@/components/ui/typography";
import { fmt } from "@/lib/utils";

export const metadata: Metadata = { title: "Meus pedidos" };

const TONE = { pendente: "text-amber-700 dark:text-amber-400", aprovada: "text-emerald-700 dark:text-emerald-400", negada: "text-rose-700 dark:text-rose-400" } as const;

export default async function MyRequests() {
  const s = await requireSession("mobile:use");
  const [{ lookups }, requests] = await Promise.all([loadBase(), requestsService.list()]);
  // Agente vê só os próprios pedidos; perfis de gestão (prévia) veem todos.
  const list = s.role === "agente" ? requests.filter((r) => r.requestedById === s.sub) : requests;
  return (
    <>
      <MobileHeader />
      <div className="px-4 pt-6">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <Eyebrow className="mb-2">Pedidos</Eyebrow>
            <h1 className="text-[1.75rem] leading-tight font-[450] tracking-[-0.05em]">Minhas solicitações</h1>
          </div>
          <Link href="/m/solicitar" className="inline-flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-soft-md">
            <Plus className="size-5" />
            <span className="sr-only">Nova solicitação</span>
          </Link>
        </div>
        <ul className="flex flex-col gap-2">
          {list.map((r) => (
            <li key={r.id} className="rounded-2xl bg-muted p-4 shadow-soft">
              <div className="flex items-center justify-between gap-3">
                <span className="truncate text-sm font-medium">{lookups.people[r.personId]?.name} → {lookups.areas[r.areaId]?.name}</span>
                <MicroLabel className={TONE[r.status]}>{r.status}</MicroLabel>
              </div>
              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{r.reason}</p>
              <p className="mt-2 border-t border-border/60 pt-2 font-mono text-[11px] text-muted-foreground">
                {fmt.dateTime(r.from)} até {fmt.time(r.to)}
                {r.decisionNote && ` · ${r.decisionNote}`}
              </p>
            </li>
          ))}
          {list.length === 0 && <li className="rounded-2xl bg-muted p-4 text-sm text-muted-foreground">Nenhum pedido ainda.</li>}
        </ul>
      </div>
    </>
  );
}
