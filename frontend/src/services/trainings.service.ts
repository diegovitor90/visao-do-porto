import type { Training } from "@/types/domain";
import { trainingsMock } from "@/data/trainings.mock";
import { assertCan, type Actor } from "@/lib/auth/guard";
import { mock, mockId } from "./_client";
import { call, isReal } from "./backend";

/** Capacitações (NR-29, NR-35...) no Spring Boot: /trabalhadores/{id}/capacitacoes. */
interface CapacitacaoOut {
  id: string;
  trabalhadorId: string;
  codigo: string;
  nome: string;
  realizadaEm: string;
  validaAte: string;
  verificada: boolean;
  fonte: string;
  verificadaPor: string | null;
}

const toTraining = (c: CapacitacaoOut): Training => ({
  id: c.id,
  personId: c.trabalhadorId,
  code: c.codigo,
  name: c.nome,
  doneOn: c.realizadaEm,
  validUntil: c.validaAte,
  verified: c.verificada,
  source: c.fonte,
  verifiedBy: c.verificadaPor,
});

/** Situação de uma capacitação, calculada pelo Spring (fonte única da regra). */
export type TrainingStatus = "valida" | "vencida" | "nao_verificada" | "ausente";

interface ConsultaOut {
  trabalhadorId: string;
  codigo: string;
  dataReferencia: string;
  fuso: string;
  situacao: "VALIDA" | "VENCIDA" | "NAO_VERIFICADA" | "AUSENTE";
  autorizacaoAcesso: string;
  registros: CapacitacaoOut[];
}
export const trainingsService = {
  async list(personId: string): Promise<Training[]> {
    if (!isReal("spring")) return mock(trainingsMock.filter((t) => t.personId === personId));
    return (await call<CapacitacaoOut[]>("spring", `/trabalhadores/${encodeURIComponent(personId)}/capacitacoes`)).map(toTraining);
  },
  async create(personId: string, input: Omit<Training, "id" | "personId">, actor: Actor): Promise<Training> {
    assertCan(actor, "people:edit");
    if (!isReal("spring")) return mock({ ...input, id: mockId("t"), personId });
    const out = await call<CapacitacaoOut>("spring", `/trabalhadores/${encodeURIComponent(personId)}/capacitacoes`, {
      method: "POST",
      body: JSON.stringify({
        codigo: input.code,
        nome: input.name,
        realizadaEm: input.doneOn,
        validaAte: input.validUntil,
        verificada: input.verified,
        fonte: input.source,
        verificadaPor: input.verifiedBy,
      }),
    });
    return toTraining(out);
  },
    async situation(personId: string, code: string): Promise<{ status: TrainingStatus; referenceDate: string; timezone: string }> {
    if (!isReal("spring")) {
      // Sem Spring: mesma regra, calculada nos dados de teste.
      const regs = trainingsMock.filter((t) => t.personId === personId && t.code === code);
      const status: TrainingStatus = regs.length === 0 ? "ausente"
        : regs.some((t) => trainingSituation(t) === "valida") ? "valida"
        : regs.some((t) => !t.verified) ? "nao_verificada" : "vencida";
      return mock({ status, referenceDate: new Date().toISOString().slice(0, 10), timezone: "America/Sao_Paulo" });
    }
    const out = await call<ConsultaOut>(
      "spring",
      `/trabalhadores/${encodeURIComponent(personId)}/capacitacoes/${encodeURIComponent(code)}/situacao`,
    );
    return { status: out.situacao.toLowerCase() as TrainingStatus, referenceDate: out.dataReferencia, timezone: out.fuso };
  },
};

/** Situação na data de hoje (fuso de São Paulo). */
export function trainingSituation(t: Training, today = new Date().toISOString().slice(0, 10)): "valida" | "vencida" | "nao_verificada" {
  if (!t.verified) return "nao_verificada";
  return t.validUntil >= today ? "valida" : "vencida";
}
