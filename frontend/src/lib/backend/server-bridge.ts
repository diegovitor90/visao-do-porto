import "server-only";
import { cookies } from "next/headers";
import { UPSTREAM_COOKIE, tokenFor, upstreamFetch } from "./upstream";
import { SESSION_COOKIE, verifySession } from "@/lib/auth/session";
import type { BackendName } from "./registry";

/**
 * Quando um service roda no SERVIDOR (Server Component), ele chama o backend direto,
 * com o token do login guardado em cookie httpOnly. No NAVEGADOR, o mesmo service passa
 * pelo proxy /api/b. Este arquivo registra a versão servidor em globalThis; ele é importado
 * por lib/auth/server.ts, que toda página carrega.
 */
async function serverCall(name: BackendName, path: string, init?: RequestInit): Promise<Response> {
  let token: string | null = null;
  try {
    const jar = await cookies();
    const session = await verifySession(jar.get(SESSION_COOKIE)?.value);
    token = await tokenFor(name, session, jar.get(UPSTREAM_COOKIE)?.value ?? null);
  } catch {
    token = null;
  }
  return upstreamFetch(name, path, init, token);
}

(globalThis as { __vdpServerCall?: typeof serverCall }).__vdpServerCall = serverCall;

export {};
