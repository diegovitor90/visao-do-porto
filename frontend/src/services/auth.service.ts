import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { systemUsersMock } from "@/data/system-users.mock";
import { credentialsMock } from "@/data/credentials.mock";
import type { SystemUser } from "@/types/domain";

/**
 * Autenticação MOCK (só servidor). Em produção: trocar por chamada ao IdP/backend
 * (ex.: POST /auth/login) e remover system-users.mock.ts.
 */
export const DEMO_2FA_CODE = "123456";

function sha256(v: string): Buffer {
  return createHash("sha256").update(v, "utf8").digest();
}

export function checkCredentials(matricula: string, password: string): SystemUser | null {
  const user = systemUsersMock.find((u) => u.matricula === matricula);
  // Compara sempre (mesmo sem usuário) para não vazar quem existe pelo tempo de resposta.
  const expected = Buffer.from((user && credentialsMock[user.id]) ?? "0".repeat(64), "hex");
  const ok = timingSafeEqual(sha256(password), expected);
  if (!user || !ok || user.status !== "ativo") return null;
  return user;
}

export function findUserById(id: string): SystemUser | null {
  return systemUsersMock.find((u) => u.id === id) ?? null;
}

export function check2fa(code: string): boolean {
  const a = Buffer.from(code.padEnd(6, "x"));
  const b = Buffer.from(DEMO_2FA_CODE);
  return a.length === b.length && timingSafeEqual(a, b);
}
