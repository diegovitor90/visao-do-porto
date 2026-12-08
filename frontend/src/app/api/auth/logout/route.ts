import { NextResponse, type NextRequest } from "next/server";
import { PREAUTH_COOKIE, SESSION_COOKIE } from "@/lib/auth/session";
import { isSameOrigin } from "@/lib/auth/same-origin";
import { UPSTREAM_COOKIE } from "@/lib/backend/upstream";

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Origem inválida." }, { status: 403 });
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE);
  res.cookies.delete(PREAUTH_COOKIE);
  res.cookies.delete(UPSTREAM_COOKIE);
  return res;
}
