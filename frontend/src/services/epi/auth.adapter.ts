import "server-only";
import type { Role } from "@/types/domain";
import { upstreamFetch } from "@/lib/backend/upstream";

/**
 * Login real no epi_auth (POST /auth/login). Perfis dela → papéis do front:
 *   SUPERVISOR → gestor (ou superadmin/admin, se o usuário estiver em EPI_SUPERADMIN_USERS / EPI_ADMIN_USERS)
 *   OPERADOR   → operador
 *   FUNCIONARIO → funcionario (vê só os próprios registros)
 */
export interface EpiLogin {
  token: string;
  expiresIn: number;
  username: string;
  name: string;
  role: Role;
  employeeCode: string | null;
}

function listEnv(name: string): string[] {
  return (process.env[name] ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
}

export function mapRole(epiRole: string, username: string): Role | null {
  const u = username.toLowerCase();
  if (listEnv("EPI_SUPERADMIN_USERS").includes(u)) return "superadmin";
  if (listEnv("EPI_ADMIN_USERS").includes(u)) return "admin";
  switch (epiRole) {
    case "SUPERVISOR":
      return "gestor";
    case "OPERADOR":
      return listEnv("EPI_AGENT_USERS").includes(u) ? "agente" : "operador";
    case "FUNCIONARIO":
      return "funcionario";
    default:
      return null;
  }
}

export type LoginResult = { ok: true; user: EpiLogin } | { ok: false; status: number; error: string; retryAfter?: string };

export async function epiLogin(username: string, password: string): Promise<LoginResult> {
  const res = await upstreamFetch("auth", "/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 429) return { ok: false, status: 429, error: "Muitas tentativas. Tente mais tarde.", retryAfter: res.headers.get("Retry-After") ?? undefined };
    if (res.status === 401) return { ok: false, status: 401, error: "Usuário ou senha inválidos." };
    return { ok: false, status: 503, error: "Serviço de login indisponível." };
  }
  const u = body?.user ?? {};
  const role = mapRole(String(u.role ?? ""), String(u.username ?? username));
  if (!role || typeof body?.access_token !== "string") return { ok: false, status: 403, error: "Perfil sem acesso a este sistema." };
  return {
    ok: true,
    user: {
      token: body.access_token,
      expiresIn: Number(body.expires_in ?? 1800),
      username: String(u.username ?? username),
      name: String(u.name ?? username),
      role,
      employeeCode: u.employee_code ?? null,
    },
  };
}
