import type { AuditEvent } from "@/types/domain";
import { auditMock } from "@/data/audit.mock";
import { can } from "@/lib/auth/permissions";
import type { Actor } from "@/lib/auth/guard";
import { USE_MOCK, http, mock } from "./_client";

export const auditService = {
  /** Quem não tem audit:view_all vê só as próprias ações (regra do bloco 9 do Excalidraw). */
  async list(actor: Actor): Promise<AuditEvent[]> {
    const all = USE_MOCK ? await mock(auditMock) : await http<AuditEvent[]>("/audit");
    return can(actor.role, "audit:view_all") ? all : all.filter((e) => e.actorId === actor.id);
  },
};
