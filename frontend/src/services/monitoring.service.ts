import type { Alert, AlertStatus, Passage } from "@/types/domain";
import { alertsMock } from "@/data/alerts.mock";
import { passagesMock } from "@/data/passages.mock";
import { assertCan, type Actor } from "@/lib/auth/guard";
import { USE_MOCK, http, mock } from "./_client";

export type AlertAction = "assumir" | "confirmar" | "acionar_agente" | "falso_positivo" | "escalar" | "resolver";

export const passagesService = {
  recent(limit = 20): Promise<Passage[]> {
    return USE_MOCK ? mock(passagesMock.slice(0, limit)) : http(`/passages?limit=${limit}`);
  },
  byPerson(personId: string): Promise<Passage[]> {
    if (USE_MOCK) return mock(passagesMock.filter((p) => p.personId === personId));
    return http(`/passages?personId=${encodeURIComponent(personId)}`);
  },
};

export const alertsService = {
  list(): Promise<Alert[]> {
    return USE_MOCK ? mock(alertsMock) : http("/alerts");
  },
  /** Ação do operador sobre o alerta. Sempre exige nota em falso positivo. */
  async act(alertId: string, action: AlertAction, note: string, actor: Actor): Promise<{ status: AlertStatus }> {
    assertCan(actor, "alerts:handle");
    const status: AlertStatus =
      action === "assumir" || action === "acionar_agente" || action === "escalar" ? "tratamento" : "resolvido";
    if (USE_MOCK) return mock({ status });
    return http(`/alerts/${encodeURIComponent(alertId)}/actions`, { method: "POST", body: JSON.stringify({ action, note }) });
  },
};
