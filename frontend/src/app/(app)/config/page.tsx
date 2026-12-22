import Link from "next/link";
import type { Metadata } from "next";
import { Activity, Bell, Building2, Camera, EyeOff, ScanFace, SlidersHorizontal, Users } from "lucide-react";
import { requireSession } from "@/lib/auth/server";
import { PERMISSIONS, ROLE_LABEL, ROLE_PERMISSIONS, ROLES, can, type Permission } from "@/lib/auth/permissions";
import { Card, CardFooter, Tray } from "@/components/ui/surface";
import { SectionTitle } from "@/components/ui/typography";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Configurações" };

const CARDS: { href: string; title: string; desc: string; icon: typeof Users; permission: Permission; tag?: string }[] = [
  { href: "/config/usuarios", title: "Usuários e perfis", desc: "Quem opera o sistema, perfil, escopo de áreas e 2FA.", icon: Users, permission: "users:manage" },
  { href: "/config/cameras", title: "Câmeras e leitores", desc: "Streams, área vinculada, leitor QR e limiar facial.", icon: Camera, permission: "cameras:edit" },
  { href: "/config/cargos", title: "Cargos e grupos", desc: "Áreas e horários padrão herdados por cargo.", icon: Building2, permission: "roles:edit" },
  { href: "/config/notificacoes", title: "Notificações", desc: "Quem recebe cada alerta, canal e escalonamento.", icon: Bell, permission: "notifications:edit" },
  { href: "/config/revisao", title: "Revisão humana", desc: "Confirmar identidade e EPI quando a confiança é baixa.", icon: ScanFace, permission: "review:handle", tag: "Superadmin" },
  { href: "/config/visao", title: "Visão computacional", desc: "Limiares, classes de EPI e treino do modelo.", icon: SlidersHorizontal, permission: "vision:config", tag: "Superadmin" },
  { href: "/config/servicos", title: "Serviços", desc: "Quais backends estão ligados e respondendo.", icon: Activity, permission: "system:status", tag: "Sistema" },
  { href: "/config/privacidade", title: "Privacidade (LGPD)", desc: "Modo anônimo, rostos borrados e retenção.", icon: EyeOff, permission: "privacy:config", tag: "Superadmin" },
];

const GROUPS: Record<string, string> = {
  dashboard: "Dashboard", live: "Ao vivo", alerts: "Alertas", people: "Pessoas", areas: "Áreas", rules: "Regras",
  requests: "Solicitações", audit: "Auditoria", config: "Config.", cameras: "Câmeras", roles: "Cargos", notifications: "Notificações", users: "Usuários",
  mobile: "App", self: "Próprios registros", system: "Sistema", epi: "EPI", trackers: "Rastreadores", compliance: "Conformidade", review: "Revisão humana", vision: "Visão comp.", privacy: "Privacidade",
};

export default async function ConfigPage() {
  const s = await requireSession("config:view");
  const cards = CARDS.filter((c) => can(s.role, c.permission));

  return (
    <>
      <Tray className="mb-10 grid gap-2 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="group corner-squircle flex flex-col rounded-2xl bg-muted shadow-soft transition-shadow duration-150 outline-none hover:shadow-soft-md focus-visible:ring-2 focus-visible:ring-ring">
            <div className="p-4">
              <c.icon className="size-4 text-muted-foreground" />
              <p className="mt-3 text-sm font-medium tracking-tight">{c.title}</p>
              <p className="mt-1 text-xs font-light text-muted-foreground">{c.desc}</p>
            </div>
            <CardFooter left={c.tag ?? "Cadastro"} right="Abrir →" />
          </Link>
        ))}
      </Tray>

      <SectionTitle label="Somente leitura" title="Perfis x permissões" />
      <Tray>
        <div className="corner-squircle overflow-x-auto rounded-2xl bg-muted shadow-soft">
          <table className="w-full min-w-[900px] text-left">
            <thead>
              <tr className="border-b border-border/80">
                <th className="px-4 py-3 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">Permissão</th>
                {ROLES.map((r) => (
                  <th key={r} className="px-3 py-3 text-center font-mono text-[10px] tracking-wider text-muted-foreground uppercase">{ROLE_LABEL[r]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERMISSIONS.map((p) => {
                const [group, action] = p.split(":");
                return (
                  <tr key={p} className="border-t border-border/60">
                    <td className="px-4 py-2 text-[13px]">
                      {GROUPS[group] ?? group} <span className="font-mono text-[11px] text-muted-foreground">· {action}</span>
                    </td>
                    {ROLES.map((r) => {
                      const ok = ROLE_PERMISSIONS[r].includes(p);
                      return (
                        <td key={r} className="px-3 py-2 text-center">
                          <span className={cn("font-pixel text-[10px] uppercase", ok ? "text-emerald-700 dark:text-emerald-400/90" : "text-muted-foreground/40")}>{ok ? "sim" : "—"}</span>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Tray>
    </>
  );
}
