import type { NextRequest } from "next/server";

/**
 * Proteção CSRF para rotas POST: exige Origin igual ao host.
 * Somada ao cookie SameSite=Strict, impede que outro site dispare login/logout.
 */
export function isSameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === req.nextUrl.host;
  } catch {
    return false;
  }
}
