"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  ChartNoAxesColumn,
  HardHat,
  ScanSearch,
  History,
  Inbox,
  LayoutDashboard,
  ListChecks,
  Map,
  Smartphone,
  Settings,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";
import type { Permission } from "@/lib/auth/permissions";
import { cn } from "@/lib/utils";
import { CountBadge } from "@/components/ui/badges";
import { useSession } from "./session-provider";
import { Wordmark } from "./logo";
import { BACKEND_NAMES, isReal } from "@/lib/backend/registry";

interface Item {
  href: string;
  label: string;
  icon: LucideIcon;
  permission: Permission;
  countKey?: "alerts" | "requests";
}

const GROUPS: { title: string; items: Item[] }[] = [
  {
    title: "Operação",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, permission: "dashboard:view" },
      { href: "/ao-vivo", label: "Ao vivo", icon: Video, permission: "live:view" },
      { href: "/alertas", label: "Alertas", icon: Bell, permission: "alerts:view", countKey: "alerts" },
    ],
  },
  {
    title: "Gestão",
    items: [
      { href: "/pessoas", label: "Pessoas", icon: Users, permission: "people:view" },
      { href: "/areas", label: "Áreas e câmeras", icon: Map, permission: "areas:view" },
      { href: "/regras", label: "Regras de acesso", icon: ListChecks, permission: "rules:view" },
      { href: "/solicitacoes", label: "Solicitações", icon: Inbox, permission: "requests:view", countKey: "requests" },
      { href: "/auditoria", label: "Auditoria", icon: History, permission: "audit:view" },
    ],
  },
  {
    title: "Segurança do trabalho",
    items: [
      { href: "/epi", label: "EPI", icon: HardHat, permission: "epi:view" },
      { href: "/conformidade", label: "Conformidade por turno", icon: ChartNoAxesColumn, permission: "compliance:view" },
      { href: "/analise", label: "Análise de imagem", icon: ScanSearch, permission: "vision:analyze" },
    ],
  },
  {
    title: "Sistema",
    items: [
      { href: "/config", label: "Configurações", icon: Settings, permission: "config:view" },
      { href: "/m", label: "App do agente", icon: Smartphone, permission: "mobile:use" },
    ],
  },
];

export function Sidebar({ counts }: { counts: { alerts: number; requests: number } }) {
  const pathname = usePathname();
  const { can } = useSession();

  return (
    <aside className="sticky top-0 hidden h-svh w-60 shrink-0 flex-col border-r border-border/80 lg:flex">
      <div className="flex h-14 items-center px-5">
        <Link href="/dashboard" className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Wordmark />
        </Link>
      </div>
      <nav aria-label="Navegação principal" className="no-scrollbar flex-1 overflow-y-auto px-3 pb-6">
        {GROUPS.map((g) => {
          const items = g.items.filter((i) => can(i.permission));
          if (!items.length) return null;
          return (
            <div key={g.title} className="mt-4">
              <p className="flex h-8 items-center px-2 text-[0.8125rem] font-medium text-foreground">{g.title}</p>
              <ul className="flex flex-col gap-0.5">
                {items.map((i) => {
                  const active = pathname === i.href || pathname.startsWith(i.href + "/");
                  const Icon = i.icon;
                  return (
                    <li key={i.href}>
                      <Link
                        href={i.href}
                        data-active={active}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex h-8 w-full items-center gap-2.5 rounded-lg px-2 text-[0.8125rem] text-muted-foreground outline-none transition-colors duration-150",
                          "hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
                          "data-[active=true]:bg-primary/15 data-[active=true]:font-medium data-[active=true]:text-foreground data-[active=true]:shadow-[inset_2px_0_0_var(--highlight)]",
                        )}
                      >
                        <Icon className="size-4 shrink-0 opacity-80" />
                        <span className="flex-1 truncate">{i.label}</span>
                        {i.countKey && <CountBadge value={counts[i.countKey]} tone={i.countKey === "alerts" ? "alert" : "default"} />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>
      <div className="border-t border-border/80 px-5 py-4">
        <p className="font-mono text-[10px] tracking-wider text-brand-blue dark:text-brand-sky/80 uppercase">Visão do Porto · VLI</p>
        <p className="mt-1 font-mono text-[10px] tracking-wider text-muted-foreground/70 uppercase">{BACKEND_NAMES.some(isReal) ? `${BACKEND_NAMES.filter(isReal).length} backends ligados` : "Dados de teste"} · v0.2</p>
      </div>
    </aside>
  );
}
