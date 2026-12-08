import type { ComplianceReport } from "@/types/epi";
import { SHIFTS, simulateCells } from "@/data/epi/compliance.mock";
import { buildComplianceReport } from "@/lib/stats";


export const complianceService = {
  /**
   * A API devolve as células brutas (turno x hora x área); o cálculo de taxa, IC e conclusão é feito aqui,
   * igual para dado real e simulado. `effect` só existe no mock (0 = sem efeito de fadiga).
   */
  async report(opts: { effect?: number } = {}): Promise<ComplianceReport> {
    // O repositório dela ainda não persiste histórico por turno (docs: "falta persistência").
    // Quando existir, troque por: call<{ cells: ComplianceCell[]; ... }>("incident", "/compliance/cells").
    return buildComplianceReport(simulateCells(opts.effect ?? 0.025), SHIFTS, { simulated: true, scheduleConfirmed: false });
  },
};
