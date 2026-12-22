"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { Role } from "@/types/domain";
import { can, type Permission } from "@/lib/auth/permissions";
import type { Actor } from "@/lib/auth/guard";

/**
 * Dados NÃO sensíveis da sessão para a interface (o token fica no cookie httpOnly).
 * Esconder botões aqui é conveniência de UX; a autorização real é no middleware e na API.
 */
export interface ClientSession {
  id: string;
  name: string;
  role: Role;
  matricula: string;
  expiresAt: number; // epoch segundos
}

interface Ctx {
  session: ClientSession;
  actor: Actor;
  can: (p: Permission) => boolean;
}

const SessionCtx = createContext<Ctx | null>(null);

export function SessionProvider({ session, children }: { session: ClientSession; children: ReactNode }) {
  const value = useMemo<Ctx>(
    () => ({ session, actor: { id: session.id, role: session.role }, can: (p) => can(session.role, p) }),
    [session],
  );
  return <SessionCtx.Provider value={value}>{children}</SessionCtx.Provider>;
}

export function useSession(): Ctx {
  const ctx = useContext(SessionCtx);
  if (!ctx) throw new Error("useSession fora do SessionProvider");
  return ctx;
}

/** Renderiza filhos só com a permissão. `fallback` para mostrar versão desabilitada. */
export function Can({ permission, children, fallback = null }: { permission: Permission; children: ReactNode; fallback?: ReactNode }) {
  const { can: allowed } = useSession();
  return <>{allowed(permission) ? children : fallback}</>;
}
