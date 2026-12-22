import type { Role } from "@/types/domain";
import { can, type Permission } from "./permissions";

export interface Actor {
  id: string;
  role: Role;
}

export class ForbiddenError extends Error {
  constructor(public permission: Permission) {
    super(`Ação não permitida para o seu perfil (${permission}).`);
    this.name = "ForbiddenError";
  }
}

/** Usado pelos services antes de qualquer mutação. A API real repete esta checagem. */
export function assertCan(actor: Actor | null | undefined, permission: Permission): asserts actor is Actor {
  if (!actor || !can(actor.role, permission)) throw new ForbiddenError(permission);
}
