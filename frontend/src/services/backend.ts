/**
 * Chamada a um backend, igual no servidor e no navegador.
 * - Servidor: direto ao serviço (lib/backend/server-bridge.ts).
 * - Navegador: /api/b/<serviço>/<caminho>, que confere a sessão e a permissão antes de repassar.
 */
import { ApiError } from "./_client";
import type { BackendName } from "@/lib/backend/registry";

export { isReal } from "@/lib/backend/registry";

type ServerCall = (name: BackendName, path: string, init?: RequestInit) => Promise<Response>;

async function raw(name: BackendName, path: string, init: RequestInit = {}): Promise<Response> {
  if (typeof window === "undefined") {
    const call = (globalThis as { __vdpServerCall?: ServerCall }).__vdpServerCall;
    if (!call) throw new ApiError(500, "Ponte de backend não carregada no servidor.");
    return call(name, path, init);
  }
  return fetch(`/api/b/${name}${path}`, { ...init, credentials: "same-origin", cache: "no-store" });
}

async function detail(res: Response): Promise<string> {
  const body = await res.json().catch(() => null);
  const d = body?.detail ?? body?.error ?? body?.message;
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return d.map((x) => x?.msg ?? String(x)).join("; ");
  return `Falha ${res.status}`;
}

export async function call<T>(name: BackendName, path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const res = await raw(name, path, { ...init, headers });
  if (res.status === 401 && typeof window !== "undefined") window.location.href = "/login?expirada=1";
  if (!res.ok) throw new ApiError(res.status, await detail(res));
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

/** Saúde de um serviço (para a tela de status). */
const HEALTH: Partial<Record<BackendName, string>> = { vision: "/vision/status" };

/** Qualquer resposta do serviço (mesmo 401/404) prova que ele está no ar; 5xx não. */
export async function ping(name: BackendName): Promise<{ ok: boolean; ms: number; detail: string }> {
  const t0 = Date.now();
  try {
    const res = await raw(name, HEALTH[name] ?? "/health");
    const up = res.status < 500;
    return { ok: up, ms: Date.now() - t0, detail: up ? "no ar" : await detail(res) };
  } catch (e) {
    return { ok: false, ms: Date.now() - t0, detail: (e as Error).message };
  }
}
