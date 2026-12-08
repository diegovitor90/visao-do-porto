import type { PrivacyConfig, ReviewItem, TrainingJob, VisionConfig } from "@/types/epi";
import { reviewQueueMock } from "@/data/epi/review.mock";
import { privacyConfigMock, visionConfigMock } from "@/data/epi/vision.mock";
import { assertCan, type Actor } from "@/lib/auth/guard";
import { mock, mockId } from "../_client";
import { call, isReal } from "../backend";
import { pct100 } from "./mappers";

/**
 * Tudo aqui é SUPERADMIN. O front só configura e acompanha;
 * quem treina e aplica os modelos é o backend do EPI Vision.
 */
interface RecognitionEventOut {
  id: string;
  camera_id: string;
  employee_code: string | null;
  status: string;
  similarity_score: number | null;
  confidence_score: number | null;
  requires_review: boolean;
  created_at: string;
}

export const reviewService = {
  /** Fila: eventos de reconhecimento que o epi_identity marcou para revisão humana. */
  async list(): Promise<ReviewItem[]> {
    if (!isReal("identity")) return mock(reviewQueueMock);
    const events = await call<RecognitionEventOut[]>("identity", "/recognition/events?requires_review=true&limit=100");
    return events.map((e) => {
      const conf = pct100(e.confidence_score ?? e.similarity_score);
      return {
        id: e.id,
        kind: "identidade",
        at: e.created_at,
        cameraId: e.camera_id,
        areaId: "",
        confidence: conf,
        candidates: e.employee_code ? [{ personId: e.employee_code, confidence: conf }] : [],
        epi: null,
        status: "pendente",
        decidedById: null,
      } satisfies ReviewItem;
    });
  },
  /** Decisão humana. Vira rótulo para o próximo treino. */
  async decide(id: string, decision: { status: "confirmado" | "rejeitado"; personId?: string }, actor: Actor): Promise<{ status: ReviewItem["status"] }> {
    assertCan(actor, "review:handle");
    if (!isReal("identity") || id.startsWith("rv_")) return mock({ status: decision.status });
    await call("identity", "/recognition/review", {
      method: "POST",
      body: JSON.stringify({
        event_id: id,
        decision: decision.status === "confirmado" ? "CONFIRM" : "REJECT",
        final_employee_code: decision.status === "confirmado" ? decision.personId ?? null : null,
        notes: `Revisado por ${actor.id} no Visão do Porto`,
      }),
    });
    return { status: decision.status };
  },
};

export const visionService = {
  get(): Promise<VisionConfig> {
    return mock(visionConfigMock) // O backend dela ainda não expõe configuração do modelo: fica nos dados de teste.;
  },
  async save(cfg: Omit<VisionConfig, "model" | "training">, actor: Actor): Promise<{ ok: true }> {
    assertCan(actor, "vision:config");
    void cfg;
    return mock({ ok: true as const });
  },
  async train(actor: Actor): Promise<TrainingJob> {
    assertCan(actor, "vision:config");
    const job: TrainingJob = { id: mockId("tr"), createdAt: new Date().toISOString(), status: "na_fila", samples: 0, mAP50: null, promoted: false };
    return mock(job); // Treino roda por script no backend (epi_ppe/README); sem endpoint ainda.
  },
  async promote(jobId: string, actor: Actor): Promise<{ ok: true }> {
    assertCan(actor, "vision:config");
    void jobId;
    return mock({ ok: true as const });
  },
};

export const privacyService = {
  get(): Promise<PrivacyConfig> {
    return mock(privacyConfigMock) // Política de privacidade ainda local (o backend dela não guarda).;
  },
  async save(cfg: PrivacyConfig, actor: Actor): Promise<{ ok: true }> {
    assertCan(actor, "privacy:config");
    void cfg;
    return mock({ ok: true as const });
  },
};
