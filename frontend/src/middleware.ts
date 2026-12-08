import { NextResponse, type NextRequest } from "next/server";
import {
  REFRESH_WINDOW_SEC,
  SESSION_COOKIE,
  SESSION_TTL_SEC,
  cookieOptions,
  signSession,
  verifySession,
} from "@/lib/auth/session";
import { canAccessRoute, homeFor } from "@/lib/auth/permissions";

const PUBLIC_PATHS = ["/login", "/api/auth/login", "/api/auth/verify"];

/**
 * Porteiro de todas as rotas:
 * 1. Sem sessão válida: página vai para /login; API recebe 401.
 * 2. Com sessão: checa a permissão da rota (RBAC). Sem permissão: /acesso-negado.
 * 3. Renova o token quando faltam menos de 10 min (sessão deslizante).
 */
export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const isPublic = PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));
  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);

  if (isPublic) {
    if (session && pathname === "/login") return NextResponse.redirect(new URL(homeFor(session.role), req.url));
    return NextResponse.next();
  }

  if (!session) {
    if (pathname.startsWith("/api/")) return NextResponse.json({ error: "não autenticado" }, { status: 401 });
    const url = new URL("/login", req.url);
    if (pathname !== "/" && pathname !== "/dashboard") url.searchParams.set("next", pathname + search);
    const res = NextResponse.redirect(url);
    res.cookies.delete(SESSION_COOKIE);
    return res;
  }

  if (pathname !== "/acesso-negado" && !pathname.startsWith("/api/")) {
    const isMobile = pathname === "/m" || pathname.startsWith("/m/");
    if (session.role === "agente" && !isMobile) return NextResponse.redirect(new URL("/m", req.url));
    const isSelf = pathname === "/meu" || pathname.startsWith("/meu/");
    if (session.role === "funcionario" && !isSelf) return NextResponse.redirect(new URL("/meu", req.url));
    if (!canAccessRoute(session.role, pathname)) return NextResponse.redirect(new URL("/acesso-negado", req.url));
  }

  const res = NextResponse.next();
  const now = Math.floor(Date.now() / 1000);
  if (session.exp - now < REFRESH_WINDOW_SEC) {
    const fresh = await signSession(session);
    res.cookies.set(SESSION_COOKIE, fresh, cookieOptions(SESSION_TTL_SEC));
  }
  res.headers.set("Cache-Control", "no-store"); // telas com dados pessoais não ficam em cache
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.png|textures/|brand/|robots.txt).*)"],
};
