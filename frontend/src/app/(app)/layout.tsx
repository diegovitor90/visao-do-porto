import { requireSession } from "@/lib/auth/server";
import { SessionProvider } from "@/components/shell/session-provider";
import { Sidebar } from "@/components/shell/sidebar";
import { Topbar } from "@/components/shell/topbar";
import { IdleLogout } from "@/components/shell/idle-logout";
import { alertsService } from "@/services/monitoring.service";
import { camerasService } from "@/services/cameras.service";
import { requestsService } from "@/services/requests.service";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  // Defesa em profundidade: o middleware já barrou, mas o layout revalida a sessão.
  const s = await requireSession();
  const [alerts, cameras, requests] = await Promise.all([alertsService.list(), camerasService.list(), requestsService.list()]);
  const openAlerts = alerts.filter((a) => a.status !== "resolvido").length;

  return (
    <SessionProvider session={{ id: s.sub, name: s.name, role: s.role, matricula: s.matricula, expiresAt: s.exp }}>
      <div className="flex min-h-svh">
        <Sidebar counts={{ alerts: openAlerts, requests: requests.filter((r) => r.status === "pendente").length }} />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar
            camerasOnline={cameras.filter((c) => c.status === "online").length}
            camerasTotal={cameras.length}
            openAlerts={openAlerts}
          />
          <main id="conteudo" className="mx-auto w-full max-w-[1400px] flex-1 px-6 py-8">
            {children}
          </main>
        </div>
      </div>
      <IdleLogout />
    </SessionProvider>
  );
}
