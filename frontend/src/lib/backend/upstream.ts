import "server-only";
import { SignJWT } from "jose";
import type { Role } from "@/types/domain";
import { BACKENDS, type BackendName } from "./registry";

export const UPSTREAM_COOKIE = "ita_upstream";
const TIMEOUT_MS = 10_000;

export function baseUrl(name: BackendName): string | null {
  const v = process.env[BACKENDS[name].env];
  if (!v) return null;
  try {
    const u = new URL(v);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return v.replace(/\/+$/, "");
  } catch {
    return null;
  }
}

/** Caminho seguro: começa com "/", sem "..", sem barra dupla, sem esquema. */
export function safePath(path: string): string | null {
  if (!path.startsWith("/") || path.startsWith("//")) return null;
  if (/(^|\/)\.\.?(\/|$)/.test(path) || /[\\\0]/.test(path) || /^\/[a-z]+:/i.test(path)) return null;
  return path;
}

/** Chamada servidor → backend, com timeout e o token do login real (se houver). */
export async function upstreamFetch(name: BackendName, path: string, init: RequestInit = {}, token?: string | null): Promise<Response> {
  const base = baseUrl(name);
  const p = safePath(path);
  if (!base) return new Response(JSON.stringify({ detail: `Serviço ${name} não configurado.` }), { status: 501 });
  if (!p) return new Response(JSON.stringify({ detail: "Caminho inválido." }), { status: 400 });
  const headers = new Headers(init.headers);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    return await fetch(base + p, { ...init, headers, signal: ctrl.signal, cache: "no-store", redirect: "manual" });
  } catch (e) {
    const msg = (e as Error).name === "AbortError" ? "tempo esgotado" : "fora do ar";
    return new Response(JSON.stringify({ detail: `Serviço ${name} ${msg}.` }), { status: 503 });
  } finally {
    clearTimeout(t);
  }
}

/**
 * O epi_identity não aceita o token do epi_auth (papéis diferentes: ADMIN/SECURITY_MANAGER/OPERATOR).
 * O epi_incident dela resolve isso emitindo um token de serviço; fazemos o mesmo aqui,
 * no servidor, com o segredo compartilhado EPI_JWT_SECRET e validade de 5 minutos.
 */
const IDENTITY_ROLE: Partial<Record<Role, string>> = {
  superadmin: "ADMIN",
  admin: "ADMIN",
  gestor: "SECURITY_MANAGER",
  operador: "OPERATOR",
  agente: "OPERATOR",
};

export async function tokenFor(name: BackendName, user: { sub: string; role: Role } | null, upstream: string | null): Promise<string | null> {
  if (name !== "identity") return upstream;
  const secret = process.env.EPI_JWT_SECRET;
  const role = user ? IDENTITY_ROLE[user.role] : undefined;
  if (!secret || !role) return upstream;
  return new SignJWT({ role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user!.sub)
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(new TextEncoder().encode(secret));
}
