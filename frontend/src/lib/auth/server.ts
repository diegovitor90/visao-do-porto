import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, verifySession, type VerifiedSession } from "./session";
import { can, type Permission } from "./permissions";
import "@/lib/backend/server-bridge";

/** Lê e valida a sessão em Server Components e Route Handlers. */
export async function getSession(): Promise<VerifiedSession | null> {
  const store = await cookies();
  return verifySession(store.get(SESSION_COOKIE)?.value);
}

/** Exige sessão (e opcionalmente uma permissão). Defesa em profundidade além do middleware. */
export async function requireSession(permission?: Permission): Promise<VerifiedSession> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (permission && !can(session.role, permission)) redirect("/acesso-negado");
  return session;
}
