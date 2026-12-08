import type { RemovalReport } from "@/types/epi";
import { minutesAgo } from "../_time";

/** Motivos de retirada/não uso (NR-6). FICTÍCIO. */
export const removalReportsMock: RemovalReport[] = [
  { id: "mr_41", incidentId: "ep_2198", personId: "p_05", anonymous: false, item: "mascara", reason: "calor", note: "Máscara abafa muito no armazém à tarde.", reportedBy: "supervisor", actorId: "u_gestor", at: minutesAgo(150), status: "encaminhado_sesmt" },
  { id: "mr_40", incidentId: null, personId: null, anonymous: true, item: "luva", reason: "tamanho", note: "Só tem tamanho G no almoxarifado.", reportedBy: "trabalhador", actorId: null, at: minutesAgo(60 * 5), status: "registrado" },
  { id: "mr_39", incidentId: null, personId: "p_03", anonymous: false, item: "protetor_auricular", reason: "atrapalha", note: "Não escuto o rádio durante a manobra.", reportedBy: "trabalhador", actorId: "u_agente", at: minutesAgo(60 * 26), status: "encaminhado_sesmt" },
  { id: "mr_38", incidentId: null, personId: null, anonymous: true, item: "oculos", reason: "danificado", note: "Lente riscada, embaça.", reportedBy: "trabalhador", actorId: null, at: minutesAgo(60 * 50), status: "resolvido" },
  { id: "mr_37", incidentId: null, personId: "p_06", anonymous: false, item: "cinto", reason: "sem_treinamento", note: "Novo na obra, ainda não fez NR-35.", reportedBy: "supervisor", actorId: "u_gestor", at: minutesAgo(60 * 72), status: "resolvido" },
  { id: "mr_36", incidentId: null, personId: null, anonymous: true, item: "mascara", reason: "calor", note: null, reportedBy: "trabalhador", actorId: null, at: minutesAgo(60 * 96), status: "registrado" },
];
