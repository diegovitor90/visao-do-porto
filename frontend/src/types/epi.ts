/**
 * Contrato com o EPI Vision (FastAPI). Separado de domain.ts de propósito:
 * controle de acesso (quem entra onde) e conformidade de EPI (como a pessoa está equipada)
 * são responsabilidades diferentes, com APIs diferentes.
 * Datas: ISO 8601. Taxas: 0 a 1.
 */

export type EpiItem = "capacete" | "colete" | "oculos" | "luva" | "botina" | "protetor_auricular" | "cinto" | "mascara";

/** "nao_visivel" ≠ "ausente": oclusão/ângulo não prova falta de EPI. */
export type EpiState = "ok" | "ausente" | "nao_visivel" | "uso_incorreto";

export interface EpiCheck {
  item: EpiItem;
  state: EpiState;
  /** Confiança do detector (0 a 100). */
  confidence: number;
}

/** Item 4: requisito por área, operação e/ou função. Campo nulo = vale para todos. */
export interface EpiRequirement {
  id: string;
  areaId: string;
  operation: string | null;
  jobRoleId: string | null;
  items: EpiItem[];
  note: string | null;
  version: number;
  updatedAt: string;
  updatedById: string;
}

export type IncidentStatus = "aberto" | "tratamento" | "resolvido";
export type IncidentKind = "epi" | "rastreador";

/** Item 5: uma ocorrência agrupa detecções repetidas (sem duplicar). */
export interface EpiIncident {
  id: string;
  kind: IncidentKind;
  severity: "critico" | "atencao" | "info";
  status: IncidentStatus;
  /** Nulo quando o modo anônimo está ativo e o caso ainda não justifica identificar. */
  personId: string | null;
  anonymized: boolean;
  areaId: string;
  operation: string | null;
  checks: EpiCheck[];
  firstAt: string;
  lastAt: string;
  /** Quantas detecções foram agrupadas nesta ocorrência. */
  occurrences: number;
  /** Item 3 (fusão): câmeras que viram a mesma pessoa na janela. */
  cameraIds: string[];
  /** Item 6: texto da divergência câmera x rastreador, quando houver. */
  trackerNote: string | null;
  ownerId: string | null;
  requirementId: string | null;
  notes: { at: string; actorId: string; text: string }[];
}

/** Item 6: etiqueta (tag) presa no EPI. Posição no mesmo viewBox do mapa (1000 x 560). */
export interface EpiTracker {
  id: string;
  tag: string;
  item: EpiItem;
  personId: string | null;
  areaId: string;
  x: number;
  y: number;
  lastSeenAt: string;
  battery: number;
  status: "ok" | "sem_sinal" | "divergente";
}

/** Item 8 (NR-6): motivo de retirada/não uso informado pelo trabalhador ou supervisor. */
export type RemovalReason = "calor" | "tamanho" | "danificado" | "atrapalha" | "sem_treinamento" | "outro";

export interface RemovalReport {
  id: string;
  incidentId: string | null;
  personId: string | null;
  /** Trabalhador pode registrar sem se identificar. */
  anonymous: boolean;
  item: EpiItem;
  reason: RemovalReason;
  note: string | null;
  reportedBy: "trabalhador" | "supervisor";
  actorId: string | null;
  at: string;
  /** NR-6: EPI impróprio precisa ser comunicado e tratado pelo empregador/SESMT. */
  status: "registrado" | "encaminhado_sesmt" | "resolvido";
}

/** Item 2: fila de revisão humana (baixa confiança). Só superadmin. */
export interface ReviewItem {
  id: string;
  kind: "identidade" | "epi";
  at: string;
  cameraId: string;
  areaId: string;
  confidence: number;
  candidates: { personId: string; confidence: number }[];
  epi: EpiCheck | null;
  status: "pendente" | "confirmado" | "rejeitado";
  decidedById: string | null;
}

/** Ajustes da visão computacional (o treino roda no backend; aqui só configura e acompanha). */
export interface VisionConfig {
  model: { detector: string; version: string; trainedAt: string; mAP50: number; dataset: number };
  thresholds: {
    /** Acima: identidade aceita automaticamente. */
    identityAuto: number;
    /** Entre review e auto: vai para revisão humana. Abaixo: descartado. */
    identityReview: number;
    /** Confiança mínima para afirmar "EPI presente". */
    epiPresent: number;
    /** Oclusão acima disso vira "não visível" em vez de "ausente". */
    occlusionNotVisible: number;
  };
  fusion: { windowSec: number; minCameras: number };
  dedupWindowMin: number;
  classes: { item: EpiItem; enabled: boolean; minConfidence: number }[];
  training: {
    labeledFromReview: number;
    pendingLabels: number;
    jobs: TrainingJob[];
  };
}

export interface TrainingJob {
  id: string;
  createdAt: string;
  status: "na_fila" | "treinando" | "concluido" | "falhou";
  samples: number;
  mAP50: number | null;
  promoted: boolean;
}

/** Item 9: privacidade (LGPD). */
export interface PrivacyConfig {
  anonymousByDefault: boolean;
  identifyWhen: { minSeverity: "critico" | "atencao"; minOccurrences: number; windowMin: number };
  blurFacesInEvidence: boolean;
  retentionDays: number;
}

/** Item 7: conformidade por hora do turno. */
export interface RateCI {
  rate: number;
  low: number;
  high: number;
  n: number;
}

export interface ComplianceReport {
  simulated: boolean;
  scheduleConfirmed: boolean;
  shifts: { id: string; label: string; start: string; end: string }[];
  byHour: (RateCI & { hour: number })[];
  byShift: (RateCI & { shiftId: string; hours: (RateCI & { hour: number })[] })[];
  heatmap: { areaId: string; hour: number; rate: number; n: number }[];
  topMissing: { hour: number; items: { item: EpiItem; count: number }[] }[];
  /** Diferença (pontos de 0 a 1) entre o fim (5ª e 6ª h) e o início (1ª e 2ª h) do turno, com IC 95%. */
  trend: { diff: number; low: number; high: number; verdict: "aumenta" | "diminui" | "sem_diferenca" };
}

/** Célula bruta (turno x hora x área). É o que a API devolve; o front calcula taxas e IC. */
export interface ComplianceCell {
  shiftId: string;
  hour: number;
  areaId: string;
  observed: number;
  nonCompliant: number;
  missing: Partial<Record<EpiItem, number>>;
}
