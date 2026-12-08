"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Home, Inbox, ScanLine } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/m", label: "Início", icon: Home },
  { href: "/m/verificar", label: "Verificar", icon: ScanLine },
  { href: "/m/alertas", label: "Alertas", icon: Bell },
  { href: "/m/solicitacoes", label: "Pedidos", icon: Inbox },
];

/** Barra inferior do app (alvos de toque de 56px, respeita a área segura do iPhone). */
export function BottomNav({ alerts }: { alerts: number }) {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Navegação do app"
      className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[440px] border-t border-border/80 bg-background/90 backdrop-blur"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="grid grid-cols-4">
        {ITEMS.map((i) => {
          const active = i.href === "/m" ? pathname === "/m" : pathname.startsWith(i.href);
          const Icon = i.icon;
          return (
            <li key={i.href}>
              <Link
                href={i.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-14 flex-col items-center justify-center gap-1 text-[11px] outline-none transition-colors duration-150 focus-visible:bg-white/[0.04]",
                  active ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {active && <span aria-hidden className="absolute top-0 h-0.5 w-8 rounded-full bg-primary" />}
                <Icon className="size-5" />
                {i.label}
                {i.href === "/m/alertas" && alerts > 0 && (
                  <span className="font-pixel absolute top-2 left-1/2 ml-2 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] text-white">
                    {alerts}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
