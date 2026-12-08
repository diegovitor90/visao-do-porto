import type { AccessRequest } from "@/types/domain";
import { daysFromNow, hoursFromNow, minutesAgo } from "./_time";

export const requestsMock: AccessRequest[] = [
  { id: "rq_301", personId: "p_01", areaId: "a_b102", from: hoursFromNow(0), to: hoursFromNow(2), reason: "Apoio na amarração do navio MV Itaqui Star.", requestedById: "u_agente", createdAt: minutesAgo(4), status: "pendente", decidedById: null, decisionNote: null },
  { id: "rq_300", personId: "p_08", areaId: "a_b105", from: daysFromNow(1), to: daysFromNow(1.1), reason: "Vistoria de carga da Vale.", requestedById: "u_agente", createdAt: minutesAgo(55), status: "pendente", decidedById: null, decisionNote: null },
  { id: "rq_298", personId: "p_02", areaId: "a_iqi16", from: minutesAgo(300), to: daysFromNow(1), reason: "Cobertura de equipe no IQI16.", requestedById: "u_gestor", createdAt: minutesAgo(320), status: "aprovada", decidedById: "u_gestor", decisionNote: "Validade de 1 dia." },
  { id: "rq_295", personId: "p_03", areaId: "a_b101", from: minutesAgo(600), to: minutesAgo(480), reason: "Troca de turno.", requestedById: "u_agente", createdAt: minutesAgo(620), status: "negada", decidedById: "u_gestor", decisionNote: "Sem escala aprovada para o berço." },
];
