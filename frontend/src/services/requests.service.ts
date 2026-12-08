import type { AccessRequest } from "@/types/domain";
import { requestsMock } from "@/data/requests.mock";
import { assertCan, type Actor } from "@/lib/auth/guard";
import { USE_MOCK, http, mock, mockId } from "./_client";

export const requestsService = {
  list(): Promise<AccessRequest[]> {
    return USE_MOCK ? mock(requestsMock) : http("/requests");
  },
  async create(input: Pick<AccessRequest, "personId" | "areaId" | "from" | "to" | "reason">, actor: Actor): Promise<AccessRequest> {
    assertCan(actor, "requests:create");
    const base = { ...input, requestedById: actor.id, createdAt: new Date().toISOString(), status: "pendente" as const, decidedById: null, decisionNote: null };
    if (USE_MOCK) return mock({ ...base, id: mockId("rq") });
    return http("/requests", { method: "POST", body: JSON.stringify(input) });
  },
  async decide(
    id: string,
    decision: { decision: "aprovar"; until: string } | { decision: "negar"; reason: string },
    actor: Actor,
  ): Promise<void> {
    assertCan(actor, "requests:approve");
    if (USE_MOCK) return mock(undefined);
    return http(`/requests/${encodeURIComponent(id)}/decision`, { method: "POST", body: JSON.stringify(decision) });
  },
};
