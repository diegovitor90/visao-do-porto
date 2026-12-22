import type { PrivacyConfig, VisionConfig } from "@/types/epi";
import { minutesAgo } from "../_time";

/** Configuração da visão computacional. FICTÍCIO (números ilustrativos). */
export const visionConfigMock: VisionConfig = {
  model: { detector: "YOLO (pessoas + EPI)", version: "epi-v4.2", trainedAt: minutesAgo(60 * 24 * 9), mAP50: 0.87, dataset: 18420 },
  thresholds: { identityAuto: 90, identityReview: 60, epiPresent: 70, occlusionNotVisible: 45 },
  fusion: { windowSec: 20, minCameras: 1 },
  dedupWindowMin: 15,
  classes: [
    { item: "capacete", enabled: true, minConfidence: 70 },
    { item: "colete", enabled: true, minConfidence: 70 },
    { item: "botina", enabled: true, minConfidence: 65 },
    { item: "oculos", enabled: true, minConfidence: 60 },
    { item: "luva", enabled: true, minConfidence: 60 },
    { item: "protetor_auricular", enabled: true, minConfidence: 55 },
    { item: "mascara", enabled: true, minConfidence: 65 },
    { item: "cinto", enabled: false, minConfidence: 75 },
  ],
  training: {
    labeledFromReview: 1240,
    pendingLabels: 4,
    jobs: [
      { id: "tr_12", createdAt: minutesAgo(60 * 24 * 9), status: "concluido", samples: 18420, mAP50: 0.87, promoted: true },
      { id: "tr_11", createdAt: minutesAgo(60 * 24 * 24), status: "concluido", samples: 17100, mAP50: 0.84, promoted: false },
      { id: "tr_10", createdAt: minutesAgo(60 * 24 * 40), status: "falhou", samples: 16950, mAP50: null, promoted: false },
    ],
  },
};

/** LGPD: anônimo por padrão; identifica só em caso grave e persistente. */
export const privacyConfigMock: PrivacyConfig = {
  anonymousByDefault: true,
  identifyWhen: { minSeverity: "critico", minOccurrences: 3, windowMin: 30 },
  blurFacesInEvidence: true,
  retentionDays: 90,
};
