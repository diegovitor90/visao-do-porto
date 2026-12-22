import type { Area } from "@/types/domain";
import { areasMock } from "@/data/areas.mock";
import { assertCan, type Actor } from "@/lib/auth/guard";
import { USE_MOCK, http, mock, mockId } from "./_client";

export const areasService = {
  list(): Promise<Area[]> {
    return USE_MOCK ? mock(areasMock) : http("/areas");
  },
  async create(input: Omit<Area, "id" | "occupancy" | "cameraIds">, actor: Actor): Promise<Area> {
    assertCan(actor, "areas:edit");
    if (USE_MOCK) return mock({ ...input, id: mockId("a"), occupancy: 0, cameraIds: [] });
    return http("/areas", { method: "POST", body: JSON.stringify(input) });
  },
};
