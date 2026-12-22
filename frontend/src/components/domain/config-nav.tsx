"use client";

import { usePathname } from "next/navigation";
import type { Permission } from "@/lib/auth/permissions";
import { useSession } from "@/components/shell/session-provider";
import { SegmentedLinks } from "@/components/ui/tabs";

const ITEMS: { href: string; label: string; permission: Permission }[] = [
  { href: "/config", label: "Visão geral", permission: "config:view" },
  { href: "/config/usuarios", label: "Usuários e perfis", permission: "users:manage" },
  { href: "/config/cameras", label: "Câmeras e leitores", permission: "cameras:edit" },
  { href: "/config/cargos", label: "Cargos e grupos", permission: "roles:edit" },
  { href: "/config/notificacoes", label: "Notificações", permission: "notifications:edit" },
];

export function ConfigNav() {
  const pathname = usePathname();
  const { can } = useSession();
  const current = ITEMS.filter((i) => pathname === i.href || pathname.startsWith(i.href + "/")).sort((a, b) => b.href.length - a.href.length)[0]?.href ?? "/config";
  return (
    <div className="mb-6">
      <SegmentedLinks current={current} items={ITEMS.filter((i) => can(i.permission))} />
    </div>
  );
}
