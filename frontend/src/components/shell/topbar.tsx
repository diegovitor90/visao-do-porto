"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bell, LogOut, Search } from "lucide-react";
import { ROLE_LABEL } from "@/lib/auth/permissions";
import { StatusPill } from "@/components/ui/badges";
import { Avatar } from "@/components/ui/avatar";
import { ThemeToggle } from "./theme-toggle";
import { useSession } from "./session-provider";

export function Topbar({ camerasOnline, camerasTotal, openAlerts }: { camerasOnline: number; camerasTotal: number; openAlerts: number }) {
  const { session, can } = useSession();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [leaving, setLeaving] = useState(false);

  async function logout() {
    setLeaving(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border/80 bg-background/80 px-6 backdrop-blur">
      {can("people:view") && (
        <form
          role="search"
          className="relative w-full max-w-sm"
          onSubmit={(e) => {
            e.preventDefault();
            const term = q.trim().slice(0, 60);
            if (term) router.push(`/pessoas?q=${encodeURIComponent(term)}`);
          }}
        >
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <label htmlFor="global-search" className="sr-only">
            Buscar pessoa, matrícula ou QR
          </label>
          <input
            id="global-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            maxLength={60}
            autoComplete="off"
            placeholder="Buscar pessoa, matrícula ou QR"
            className="h-9 w-full rounded-full bg-muted/60 pr-4 pl-9 text-sm shadow-soft-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
          />
        </form>
      )}
      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />
        <StatusPill ok={camerasOnline === camerasTotal}>
          Câmeras <span className="tabular-nums">{camerasOnline}/{camerasTotal}</span>
        </StatusPill>
        {can("alerts:view") && (
          <Link
            href="/alertas"
            className="relative inline-flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 outline-none hover:bg-muted/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Bell className="size-4" />
            <span className="sr-only">{openAlerts} alertas abertos</span>
            {openAlerts > 0 && (
              <span className="font-pixel absolute top-1 right-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] text-white">
                {openAlerts}
              </span>
            )}
          </Link>
        )}
        <div className="ml-1 flex items-center gap-2.5 rounded-full bg-muted/55 py-1 pr-1 pl-1 shadow-soft-sm">
          <Avatar name={session.name} hue={220} size={28} />
          <div className="hidden leading-tight sm:block">
            <p className="text-[13px] font-medium">{session.name}</p>
            <p className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">{ROLE_LABEL[session.role]}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            disabled={leaving}
            className="inline-flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 outline-none hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <LogOut className="size-3.5" />
            <span className="sr-only">Sair</span>
          </button>
        </div>
      </div>
    </header>
  );
}
