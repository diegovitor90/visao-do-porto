import { NextResponse, type NextRequest } from "next/server";
import { codeSchema } from "@/lib/validation";
import { lockStatus, registerFailure, clearFailures } from "@/lib/auth/lockout";
import {
  PREAUTH_COOKIE,
  SESSION_COOKIE,
  SESSION_TTL_SEC,
  cookieOptions,
  signSession,
  verifyPreAuth,
} from "@/lib/auth/session";
import { homeFor } from "@/lib/auth/permissions";
import { isSameOrigin } from "@/lib/auth/same-origin";
import { safeNext } from "@/lib/security/safe-redirect";
import { check2fa, findUserById } from "@/services/auth.service";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Origem inválida." }, { status: 403 });

  const userId = await verifyPreAuth(req.cookies.get(PREAUTH_COOKIE)?.value);
  if (!userId) return NextResponse.json({ error: "Etapa expirada. Entre novamente." }, { status: 401 });

  const key = `2fa:${userId}`;
  if (lockStatus(key).locked) return NextResponse.json({ error: "Muitas tentativas de código." }, { status: 429 });

  const body = await req.json().catch(() => null);
  const parsed = codeSchema.safeParse(body);
  if (!parsed.success || !check2fa(parsed.data.code)) {
    registerFailure(key);
    return NextResponse.json({ error: "Código inválido." }, { status: 401 });
  }

  const user = findUserById(userId);
  if (!user || user.status !== "ativo") return NextResponse.json({ error: "Conta indisponível." }, { status: 403 });

  clearFailures(key);
  const next = typeof body?.next === "string" ? body.next : null;
  const fallback = homeFor(user.role);
  const wanted = safeNext(next, fallback);
  // Agente só entra no app móvel, mesmo que o ?next aponte para o desktop.
  const redirectTo = user.role === "agente" && !wanted.startsWith("/m") ? fallback : wanted;

  const res = NextResponse.json({ ok: true, redirect: redirectTo });
  res.cookies.set(SESSION_COOKIE, await signSession({ sub: user.id, name: user.name, role: user.role, matricula: user.matricula }), cookieOptions(SESSION_TTL_SEC));
  res.cookies.delete(PREAUTH_COOKIE);
  return res;
}
