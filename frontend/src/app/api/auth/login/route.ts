import { NextResponse, type NextRequest } from "next/server";
import { loginSchema } from "@/lib/validation";
import { clearFailures, lockStatus, registerFailure } from "@/lib/auth/lockout";
import { PREAUTH_COOKIE, PREAUTH_TTL_SEC, cookieOptions, signPreAuth } from "@/lib/auth/session";
import { isSameOrigin } from "@/lib/auth/same-origin";
import { checkCredentials } from "@/services/auth.service";
import { epiLogin } from "@/services/epi/auth.adapter";
import { baseUrl, UPSTREAM_COOKIE } from "@/lib/backend/upstream";
import { SESSION_COOKIE, SESSION_TTL_SEC, signSession } from "@/lib/auth/session";
import { homeFor } from "@/lib/auth/permissions";
import { safeNext } from "@/lib/security/safe-redirect";

export const runtime = "nodejs";

const GENERIC = "Matrícula ou senha inválidas.";

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Origem inválida." }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: GENERIC }, { status: 400 });

  const { password } = parsed.data;
  const matricula = parsed.data.matricula;
  const key = matricula.toLowerCase();
  const lock = lockStatus(key);
  if (lock.locked) {
    return NextResponse.json(
      { error: `Muitas tentativas. Tente novamente em ${Math.ceil(lock.retryInSec / 60)} min.` },
      { status: 429, headers: { "Retry-After": String(lock.retryInSec) } },
    );
  }

  // Login real (epi_auth). Sem 2º fator: o backend dela ainda não tem; a sessão sai direto.
  if (baseUrl("auth")) {
    const r = await epiLogin(matricula, password);
    if (!r.ok) {
      if (r.status === 401) registerFailure(key);
      return NextResponse.json({ error: r.error }, { status: r.status, headers: r.retryAfter ? { "Retry-After": r.retryAfter } : undefined });
    }
    clearFailures(key);
    const u = r.user;
    const fallback = homeFor(u.role);
    const wanted = safeNext(typeof body?.next === "string" ? body.next : null, fallback);
    const redirect = u.role === "agente" || u.role === "funcionario" ? fallback : wanted;
    const res = NextResponse.json({ ok: true, step: "done", redirect });
    res.cookies.set(SESSION_COOKIE, await signSession({ sub: `epi:${u.username}`, name: u.name, role: u.role, matricula: u.employeeCode ?? u.username }), cookieOptions(SESSION_TTL_SEC));
    res.cookies.set(UPSTREAM_COOKIE, u.token, cookieOptions(Math.min(u.expiresIn, 12 * 3600)));
    return res;
  }

  const user = checkCredentials(matricula.toUpperCase(), password);
  if (!user) {
    registerFailure(key);
    const after = lockStatus(key);
    const extra = after.locked ? " Conta bloqueada por 5 min." : after.remaining <= 2 ? ` Restam ${after.remaining} tentativas.` : "";
    return NextResponse.json({ error: GENERIC + extra }, { status: 401 });
  }

  clearFailures(key);
  const res = NextResponse.json({ ok: true, step: "2fa" });
  res.cookies.set(PREAUTH_COOKIE, await signPreAuth(user.id), cookieOptions(PREAUTH_TTL_SEC));
  return res;
}
