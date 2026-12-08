"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, LogOut, Monitor } from "lucide-react";
import { useSession } from "@/components/shell/session-provider";
import { Wordmark } from "@/components/shell/logo";
import { ThemeToggle } from "@/components/shell/theme-toggle";

/** Cabeçalho do app: marca ou "voltar", e sair. Quem não é agente vê atalho de volta ao desktop. */
export function MobileHeader({ back }: { back?: { href: string; label: string } }) {
  const router = useRouter();
  const { session } = useSession();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border/60 bg-background/85 px-4 backdrop-blur">
      {back ? (
        <Link href={back.href} className="-ml-2 inline-flex h-10 items-center gap-1 rounded-full pr-3 pl-1 text-sm text-muted-foreground">
          <ChevronLeft className="size-5" /> {back.label}
        </Link>
      ) : (
        <Wordmark height={24} product="campo" />
      )}
      <div className="flex items-center gap-1">
        <ThemeToggle className="size-10" />
        {session.role !== "agente" && session.role !== "funcionario" && (
          <Link href="/dashboard" className="inline-flex size-10 items-center justify-center rounded-full text-muted-foreground hover:bg-muted">
            <Monitor className="size-4" />
            <span className="sr-only">Voltar ao desktop</span>
          </Link>
        )}
        <button onClick={logout} className="inline-flex size-10 items-center justify-center rounded-full text-muted-foreground hover:bg-muted">
          <LogOut className="size-4" />
          <span className="sr-only">Sair</span>
        </button>
      </div>
    </header>
  );
}
