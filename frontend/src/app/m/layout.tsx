import type { Metadata, Viewport } from "next";
import { requireSession } from "@/lib/auth/server";
import { SessionProvider } from "@/components/shell/session-provider";
import { IdleLogout } from "@/components/shell/idle-logout";
import { BottomNav } from "@/components/mobile/bottom-nav";
import { alertsService } from "@/services/monitoring.service";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { default: "App do agente", template: "%s · App do agente" } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0a0a0a" };

/**
 * App do agente de campo (fase 2), mobile-first.
 * No desktop aparece numa coluna de celular centralizada para facilitar a revisão.
 */
export default async function MobileLayout({ children }: { children: React.ReactNode }) {
  const s = await requireSession("mobile:use");
  const alerts = (await alertsService.list()).filter((a) => a.status !== "resolvido" && a.type !== "camera_offline").length;

  return (
    <SessionProvider session={{ id: s.sub, name: s.name, role: s.role, matricula: s.matricula, expiresAt: s.exp }}>
      <div className="min-h-svh md:py-6">
        <div className="relative mx-auto min-h-svh max-w-[440px] bg-canvas md:min-h-[calc(100svh-3rem)] md:overflow-hidden md:rounded-[2.5rem] md:shadow-soft-md">
          <div className="pb-24">{children}</div>
        </div>
      </div>
      <BottomNav alerts={alerts} />
      <IdleLogout />
    </SessionProvider>
  );
}
