import { SignJWT, jwtVerify } from "jose";
import type { Role } from "@/types/domain";
import { isRole } from "./permissions";

/**
 * Sessão em JWT assinado (HS256) guardado em cookie httpOnly + SameSite=Strict.
 * - O JavaScript do navegador NÃO lê o token (protege contra XSS roubando sessão).
 * - O middleware valida assinatura, emissor, público e expiração em toda requisição.
 * Compatível com o runtime edge (sem APIs do Node).
 */
export const SESSION_COOKIE = "ita_session";
export const PREAUTH_COOKIE = "ita_preauth";
export const SESSION_TTL_SEC = 30 * 60; // 30 min, renovada enquanto houver uso
export const PREAUTH_TTL_SEC = 5 * 60;
export const REFRESH_WINDOW_SEC = 10 * 60;

const ISSUER = "itaqui-access";
const AUDIENCE = "itaqui-web";
const DEV_FALLBACK = "dev-only-insecure-secret-troque-no-env-local-0123456789";

export interface SessionUser {
  sub: string;
  name: string;
  role: Role;
  matricula: string;
}

export interface VerifiedSession extends SessionUser {
  exp: number;
}

function secretKey(): Uint8Array {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SESSION_SECRET ausente ou curto (mínimo 32 caracteres).");
    }
    return new TextEncoder().encode(DEV_FALLBACK);
  }
  return new TextEncoder().encode(s);
}

export async function signSession(user: SessionUser): Promise<string> {
  return new SignJWT({ name: user.name, role: user.role, matricula: user.matricula, typ: "session" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.sub)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SEC}s`)
    .sign(secretKey());
}

export async function verifySession(token: string | undefined | null): Promise<VerifiedSession | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), {
      issuer: ISSUER,
      audience: AUDIENCE,
      algorithms: ["HS256"],
    });
    if (payload.typ !== "session" || !payload.sub || !isRole(payload.role)) return null;
    return {
      sub: payload.sub,
      name: String(payload.name ?? ""),
      role: payload.role,
      matricula: String(payload.matricula ?? ""),
      exp: payload.exp ?? 0,
    };
  } catch {
    return null;
  }
}

/** Token de pré-autenticação: senha ok, aguardando 2º fator. */
export async function signPreAuth(sub: string): Promise<string> {
  return new SignJWT({ typ: "preauth" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(sub)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${PREAUTH_TTL_SEC}s`)
    .sign(secretKey());
}

export async function verifyPreAuth(token: string | undefined | null): Promise<string | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), {
      issuer: ISSUER,
      audience: AUDIENCE,
      algorithms: ["HS256"],
    });
    return payload.typ === "preauth" && payload.sub ? payload.sub : null;
  } catch {
    return null;
  }
}

export function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    maxAge,
  };
}
