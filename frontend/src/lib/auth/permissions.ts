import type { Role } from "@/types/domain";

/**
 * Controle de acesso baseado em papéis (RBAC).
 * Arquivo puro: roda no middleware (edge), no servidor e no cliente.
 * IMPORTANTE: o front só esconde e bloqueia na interface. A API real
 * precisa aplicar a MESMA matriz no backend.
 */
export const PERMISSIONS = [
  "dashboard:view",
  "live:view",
  "alerts:view",
  "alerts:handle",
  "people:view",
  "people:edit",
  "people:sensitive",
  "areas:view",
  "areas:edit",
  "rules:view",
  "rules:edit",
  "requests:view",
  "requests:approve",
  "audit:view",
  "audit:view_all",
  "audit:export",
  "config:view",
  "cameras:edit",
  "roles:edit",
  "notifications:edit",
  "users:manage",
  "mobile:use",
  "requests:create",
  // EPI Vision (conformidade de EPI). Responsabilidade separada do controle de acesso.
  "epi:view",
  "epi:handle",
  "epi:rules",
  "epi:reason",
  "trackers:view",
  "compliance:view",
  // Só superadmin: ajuste fino da visão computacional e privacidade.
  "review:handle",
  "vision:config",
  "privacy:config",
  // Análise de imagem (Vision API) e status dos serviços.
  "vision:analyze",
  "system:status",
  // Trabalhador vê só os próprios registros (perfil FUNCIONARIO do epi_auth).
  "self:view",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  superadmin: PERMISSIONS,
  admin: [
    "dashboard:view", "live:view", "alerts:view",
    "people:view", "people:edit", "people:sensitive",
    "areas:view", "areas:edit", "rules:view", "requests:view",
    "audit:view", "audit:view_all", "audit:export",
    "config:view", "cameras:edit", "roles:edit", "notifications:edit",
    "epi:view", "epi:rules", "trackers:view", "compliance:view", "vision:analyze", "system:status",
  ],
  gestor: [
    "dashboard:view", "live:view", "alerts:view", "alerts:handle",
    "people:view", "areas:view", "rules:view", "rules:edit",
    "requests:view", "requests:approve",
    "audit:view", "audit:view_all", "audit:export",
    "mobile:use",
    "epi:view", "epi:handle", "epi:rules", "epi:reason", "trackers:view", "compliance:view", "vision:analyze",
  ],
  operador: [
    "dashboard:view", "live:view", "alerts:view", "alerts:handle",
    "people:view", "areas:view", "rules:view", "audit:view",
    "epi:view", "epi:handle", "epi:reason", "trackers:view",
  ],
  // Agente de campo: só o app móvel (/m). Consulta pessoas, pede acesso e responde alertas.
  agente: ["mobile:use", "people:view", "alerts:view", "alerts:handle", "requests:create", "epi:view", "epi:reason"],
  funcionario: ["self:view", "epi:reason"],
};

export const ROLE_LABEL: Record<Role, string> = {
  superadmin: "Superadmin",
  admin: "Administrador",
  gestor: "Gestor de segurança",
  operador: "Operador",
  agente: "Agente de campo",
  funcionario: "Funcionário",
};

export const ROLES: Role[] = ["superadmin", "admin", "gestor", "operador", "agente", "funcionario"];

export function isRole(v: unknown): v is Role {
  return typeof v === "string" && (ROLES as string[]).includes(v);
}

export function can(role: Role | null | undefined, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role].includes(permission);
}

/** Rotas protegidas: o prefixo mais longo vence. */
const RAW_ROUTE_RULES: { prefix: string; permission: Permission }[] = [
  { prefix: "/dashboard", permission: "dashboard:view" },
  { prefix: "/ao-vivo", permission: "live:view" },
  { prefix: "/alertas", permission: "alerts:view" },
  { prefix: "/pessoas/novo", permission: "people:edit" },
  { prefix: "/pessoas", permission: "people:view" },
  { prefix: "/areas/nova", permission: "areas:edit" },
  { prefix: "/areas", permission: "areas:view" },
  { prefix: "/regras", permission: "rules:view" },
  { prefix: "/solicitacoes", permission: "requests:view" },
  { prefix: "/auditoria", permission: "audit:view" },
  { prefix: "/config/usuarios", permission: "users:manage" },
  { prefix: "/config/cameras", permission: "cameras:edit" },
  { prefix: "/config/cargos", permission: "roles:edit" },
  { prefix: "/config/notificacoes", permission: "notifications:edit" },
  { prefix: "/config/revisao", permission: "review:handle" },
  { prefix: "/config/visao", permission: "vision:config" },
  { prefix: "/config/privacidade", permission: "privacy:config" },
  { prefix: "/config", permission: "config:view" },
  { prefix: "/epi/rastreadores", permission: "trackers:view" },
  { prefix: "/epi", permission: "epi:view" },
  { prefix: "/conformidade", permission: "compliance:view" },
  { prefix: "/analise", permission: "vision:analyze" },
  { prefix: "/config/servicos", permission: "system:status" },
  { prefix: "/meu", permission: "self:view" },
  { prefix: "/m/motivo", permission: "epi:reason" },
  { prefix: "/m", permission: "mobile:use" },
];
const ROUTE_RULES = [...RAW_ROUTE_RULES].sort((a, b) => b.prefix.length - a.prefix.length);

export function requiredPermission(pathname: string): Permission | null {
  const rule = ROUTE_RULES.find((r) => pathname === r.prefix || pathname.startsWith(r.prefix + "/"));
  return rule ? rule.permission : null;
}

export function canAccessRoute(role: Role, pathname: string): boolean {
  const p = requiredPermission(pathname);
  return p === null ? true : can(role, p);
}

/** Primeira tela permitida para o papel. */
export function homeFor(role: Role): string {
  if (role === "agente") return "/m";
  if (role === "funcionario") return "/meu";
  return "/dashboard";
}
