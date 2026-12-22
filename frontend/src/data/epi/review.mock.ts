import type { ReviewItem } from "@/types/epi";
import { minutesAgo } from "../_time";

/** Fila de revisão humana: detecções com confiança entre o limiar de revisão e o automático. FICTÍCIO. */
export const reviewQueueMock: ReviewItem[] = [
  { id: "rv_91", kind: "identidade", at: minutesAgo(3), cameraId: "c21", areaId: "a_b101", confidence: 71, candidates: [{ personId: "p_02", confidence: 71 }, { personId: "p_10", confidence: 64 }], epi: null, status: "pendente", decidedById: null },
  { id: "rv_90", kind: "epi", at: minutesAgo(6), cameraId: "c25", areaId: "a_liq", confidence: 52, candidates: [{ personId: "p_10", confidence: 93 }], epi: { item: "luva", state: "nao_visivel", confidence: 52 }, status: "pendente", decidedById: null },
  { id: "rv_89", kind: "identidade", at: minutesAgo(11), cameraId: "c05", areaId: "a_tegram", confidence: 66, candidates: [{ personId: "p_09", confidence: 66 }, { personId: "p_03", confidence: 61 }, { personId: "p_01", confidence: 55 }], epi: null, status: "pendente", decidedById: null },
  { id: "rv_88", kind: "epi", at: minutesAgo(14), cameraId: "c07", areaId: "a_b102", confidence: 48, candidates: [{ personId: "p_01", confidence: 94 }], epi: { item: "oculos", state: "nao_visivel", confidence: 48 }, status: "pendente", decidedById: null },
  { id: "rv_87", kind: "identidade", at: minutesAgo(40), cameraId: "c12", areaId: "a_tpsl", confidence: 74, candidates: [{ personId: "p_04", confidence: 74 }], epi: null, status: "confirmado", decidedById: "u_super" },
  { id: "rv_86", kind: "epi", at: minutesAgo(55), cameraId: "c14", areaId: "a_iqi16", confidence: 58, candidates: [{ personId: "p_05", confidence: 90 }], epi: { item: "mascara", state: "ausente", confidence: 58 }, status: "rejeitado", decidedById: "u_super" },
];
