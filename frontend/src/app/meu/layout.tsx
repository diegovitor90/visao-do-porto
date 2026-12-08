import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { SessionProvider } from "@/components/shell/session-provider";
import { IdleLogout } from "@/components/shell/idle-logout";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { default: "Meu painel", template: "%s · Visão do Porto" } };

/** Área do trabalhador (perfil FUNCIONARIO do epi_auth): só os próprios registros. */
export default async function SelfLayout({ children }: { children: React.ReactNode }) {
  const s = await requireSession("self:view");
  return (
    <SessionProvider session={{ id: s.sub, name: s.name, role: s.role, matricula: s.matricula, expiresAt: s.exp }}>
      <div className="min-h-svh md:py-6">
        <div className="relative mx-auto min-h-svh max-w-[520px] bg-canvas md:min-h-[calc(100svh-3rem)] md:overflow-hidden md:rounded-[2.5rem] md:shadow-soft-md">
          {children}
        </div>
      </div>
      <IdleLogout />
    </SessionProvider>
  );
}
