import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Check, Send, X } from "lucide-react";
import { requireSession } from "@/lib/auth/server";
import { can } from "@/lib/auth/permissions";
import { loadBase } from "@/services/loaders";
import { checkAccess, rulesService } from "@/services/rules.service";
import { MobileHeader } from "@/components/mobile/mobile-header";
import { Avatar } from "@/components/ui/avatar";
import { LevelLabel, Tag } from "@/components/ui/badges";
import { ButtonLink } from "@/components/ui/button";
import { MetaLabel, MicroLabel } from "@/components/ui/typography";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Resultado" };

export default async function PersonResultPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ area?: string; via?: string }> }) {
  const s = await requireSession("mobile:use");
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const [{ people, areas, lookups }, rules] = await Promise.all([loadBase(), rulesService.list()]);
  const person = people.find((p) => p.id === id);
  if (!person) notFound();

  const now = new Date();
  const results = areas.map((a) => ({ area: a, check: checkAccess(person, a.id, rules, now) }));
  const selectedId = typeof sp.area === "string" && lookups.areas[sp.area] ? sp.area : (results.find((r) => r.area.level === "restrito") ?? results[0]).area.id;
  const sel = results.find((r) => r.area.id === selectedId)!;
  const allowedNow = results.filter((r) => r.check.allowed);

  return (
    <>
      <MobileHeader back={{ href: "/m/verificar", label: "Verificar" }} />
      <div className="flex flex-col gap-5 px-4 pt-5">
        <div className="flex items-center gap-3">
          <Avatar name={person.name} hue={person.hue} size={52} />
          <div className="min-w-0">
            <p className="truncate text-lg font-medium tracking-tight">{person.name}</p>
            <p className="font-mono text-[11px] text-muted-foreground">
              {lookups.roles[person.jobRoleId]?.name} · {person.qrCode}
              {sp.via === "qr" && " · lido pelo QR"}
            </p>
          </div>
        </div>

        <div>
          <MicroLabel className="px-1">Área</MicroLabel>
          <div className="no-scrollbar -mx-4 mt-2 flex gap-1.5 overflow-x-auto px-4">
            {areas.map((a) => (
              <Link
                key={a.id}
                href={`/m/pessoa/${person.id}?area=${a.id}`}
                replace
                className={cn(
                  "h-9 shrink-0 rounded-full px-3.5 text-[13px] leading-9 transition-colors",
                  a.id === selectedId ? "bg-primary/20 text-foreground shadow-soft-sm" : "bg-muted text-muted-foreground",
                )}
              >
                {a.name}
              </Link>
            ))}
          </div>
        </div>

        <div
          className={cn(
            "corner-squircle flex flex-col items-center gap-3 rounded-[1.75rem] p-7 text-center shadow-soft",
            sel.check.allowed ? "bg-emerald-500/12 shadow-[0_0_0_1px_rgb(52_211_153/0.35)]" : "bg-rose-500/12 shadow-[0_0_0_1px_rgb(244_63_94/0.4)]",
          )}
          role="status"
        >
          <span className={cn("inline-flex size-14 items-center justify-center rounded-full", sel.check.allowed ? "bg-emerald-400/20" : "bg-rose-500/20")}>
            {sel.check.allowed ? <Check className="size-7 text-emerald-700 dark:text-emerald-300" /> : <X className="size-7 text-rose-700 dark:text-rose-300" />}
          </span>
          <p className={cn("font-pixel text-xl font-bold tracking-wide uppercase", sel.check.allowed ? "text-emerald-700 dark:text-emerald-200" : "text-rose-700 dark:text-rose-200")}>
            {sel.check.allowed ? "Pode acessar" : "Não pode"}
          </p>
          <p className="text-base font-medium">{sel.area.name}</p>
          <LevelLabel level={sel.area.level} />
          <p className="text-sm text-foreground/70">{sel.check.reason}</p>
        </div>

        {!sel.check.allowed && can(s.role, "requests:create") && (
          <ButtonLink href={`/m/solicitar?pessoa=${person.id}&area=${sel.area.id}`} size="lg" icon={<Send className="size-4" />} className="w-full">
            Solicitar acesso
          </ButtonLink>
        )}

        <div className="rounded-2xl bg-muted p-4 shadow-soft">
          <MetaLabel>Liberado agora</MetaLabel>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {allowedNow.length ? allowedNow.map((r) => <Tag key={r.area.id} className="text-emerald-700 dark:text-emerald-300/90">{r.area.name}</Tag>) : <span className="text-sm text-muted-foreground">Nenhuma área neste horário.</span>}
          </div>
        </div>
      </div>
    </>
  );
}
