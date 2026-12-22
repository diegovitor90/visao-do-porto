import type { EpiIncident } from "@/types/epi";
import { minutesAgo } from "../_time";

/** Ocorrências de EPI (já agrupadas: `occurrences` = detecções somadas na mesma ocorrência). */
export const epiIncidentsMock: EpiIncident[] = [
  {
    id: "ep_2207", kind: "epi", severity: "critico", status: "aberto", personId: "p_01", anonymized: false,
    areaId: "a_b102", operation: null, requirementId: "req_b102",
    checks: [{ item: "capacete", state: "ausente", confidence: 91 }, { item: "oculos", state: "nao_visivel", confidence: 48 }, { item: "colete", state: "ok", confidence: 97 }],
    firstAt: minutesAgo(18), lastAt: minutesAgo(1), occurrences: 6, cameraIds: ["c07", "c08"], trackerNote: null, ownerId: null, notes: [],
  },
  {
    id: "ep_2206", kind: "rastreador", severity: "atencao", status: "aberto", personId: "p_02", anonymized: false,
    areaId: "a_b101", operation: null, requirementId: "req_b101",
    checks: [{ item: "capacete", state: "ausente", confidence: 88 }],
    firstAt: minutesAgo(9), lastAt: minutesAgo(3), occurrences: 3, cameraIds: ["c21"],
    trackerNote: "A tag do capacete CAP-0112 está no Tegram, a cerca de 400 m da câmera que viu a pessoa sem capacete.",
    ownerId: null, notes: [],
  },
  {
    id: "ep_2205", kind: "epi", severity: "atencao", status: "tratamento", personId: "p_03", anonymized: false,
    areaId: "a_tegram", operation: null, requirementId: "req_tegram_patio",
    checks: [{ item: "mascara", state: "ausente", confidence: 84 }, { item: "protetor_auricular", state: "ok", confidence: 79 }],
    firstAt: minutesAgo(42), lastAt: minutesAgo(12), occurrences: 3, cameraIds: ["c05"], trackerNote: null, ownerId: "u_operador",
    notes: [{ at: minutesAgo(11), actorId: "u_operador", text: "Agente acionado para orientar." }],
  },
  {
    id: "ep_2204", kind: "epi", severity: "info", status: "aberto", personId: "p_10", anonymized: false,
    areaId: "a_liq", operation: null, requirementId: "req_liq",
    checks: [{ item: "luva", state: "nao_visivel", confidence: 52 }],
    firstAt: minutesAgo(15), lastAt: minutesAgo(15), occurrences: 1, cameraIds: ["c25"], trackerNote: null, ownerId: null, notes: [],
  },
  {
    id: "ep_2203", kind: "epi", severity: "critico", status: "aberto", personId: "p_06", anonymized: false,
    areaId: "a_b98", operation: "Trabalho em altura", requirementId: "req_b98",
    checks: [{ item: "cinto", state: "ausente", confidence: 93 }, { item: "capacete", state: "ok", confidence: 95 }],
    firstAt: minutesAgo(26), lastAt: minutesAgo(4), occurrences: 4, cameraIds: [], trackerNote: null, ownerId: null, notes: [],
  },
  {
    id: "ep_2202", kind: "epi", severity: "atencao", status: "aberto", personId: "p_08", anonymized: false,
    areaId: "a_b106", operation: "Conexão de mangote", requirementId: "req_b106",
    checks: [{ item: "oculos", state: "ausente", confidence: 81 }],
    firstAt: minutesAgo(7), lastAt: minutesAgo(5), occurrences: 2, cameraIds: ["c27"], trackerNote: null, ownerId: null, notes: [],
  },
  {
    id: "ep_2201", kind: "rastreador", severity: "info", status: "aberto", personId: "p_06", anonymized: false,
    areaId: "a_pan", operation: null, requirementId: null,
    checks: [],
    firstAt: minutesAgo(25), lastAt: minutesAgo(25), occurrences: 1, cameraIds: ["c01"],
    trackerNote: "A tag do colete COL-T0245 está sem sinal há 25 min (bateria em 4%).",
    ownerId: null, notes: [],
  },
  {
    id: "ep_2198", kind: "epi", severity: "atencao", status: "resolvido", personId: "p_05", anonymized: false,
    areaId: "a_iqi16", operation: null, requirementId: "req_iqi16",
    checks: [{ item: "mascara", state: "uso_incorreto", confidence: 77 }],
    firstAt: minutesAgo(190), lastAt: minutesAgo(160), occurrences: 5, cameraIds: ["c14"], trackerNote: null, ownerId: "u_gestor",
    notes: [{ at: minutesAgo(150), actorId: "u_gestor", text: "Máscara abaixo do nariz. Orientado; motivo registrado: calor." }],
  },
];
