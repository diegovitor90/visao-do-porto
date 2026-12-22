import { assertCan, type Actor } from "@/lib/auth/guard";
import { mock } from "../_client";
import { call, isReal } from "../backend";

/**
 * Eventos gerados pelo pipeline de visão (backend/fastapi) e guardados no Spring Boot.
 * Spring: GET /api/v1/eventos e PATCH /api/v1/eventos/{id}/revisao.
 * Sem SPRING_API_URL, a tela mostra eventos de exemplo.
 */
export type VisionEventType = "INTRUSAO" | "EPI_AUSENTE" | "EPI_INDETERMINADO";
export type VisionReview = "PENDENTE" | "CONFIRMADO" | "DESCARTADO" | "INDETERMINADO";

export interface VisionEvent {
  id: string;
  cameraId: string;
  zoneId: string;
  at: string;
  type: VisionEventType;
  trackId: number;
  ruleId: string;
  confidence: number | null;
  evidenceRef: string | null;
  source: "ARQUIVO" | "WEBCAM" | "RTSP";
  explanation: string;
  review: VisionReview;
  reviewedAt: string | null;
  reviewReason: string | null;
}

interface EventoOut {
  event_id: string;
  camera_id: string;
  zone_id: string;
  timestamp: string;
  event_type: VisionEventType;
  track_id: number;
  rule_id: string;
  confidence: number | null;
  evidence_ref: string | null;
  source: VisionEvent["source"];
  explanation: string;
  review_status: VisionReview;
  reviewed_at: string | null;
  review_reason: string | null;
}

const toEvent = (e: EventoOut): VisionEvent => ({
  id: e.event_id,
  cameraId: e.camera_id,
  zoneId: e.zone_id,
  at: e.timestamp,
  type: e.event_type,
  trackId: e.track_id,
  ruleId: e.rule_id,
  confidence: e.confidence,
  evidenceRef: e.evidence_ref,
  source: e.source,
  explanation: e.explanation,
  review: e.review_status ?? "PENDENTE",
  reviewedAt: e.reviewed_at,
  reviewReason: e.review_reason,
});

const now = Date.now();
const ago = (min: number) => new Date(now - min * 60_000).toISOString();
const MOCK: VisionEvent[] = [
  { id: "c1f0e3a2-0000-4000-8000-000000000001", cameraId: "cam-berco-102", zoneId: "z-berco-102", at: ago(4), type: "EPI_AUSENTE", trackId: 17, ruleId: "epi-berco-102", confidence: 0.86, evidenceRef: null, source: "RTSP", explanation: "Pessoa na zona do berço 102 sem capacete por 3 s.", review: "PENDENTE", reviewedAt: null, reviewReason: null },
  { id: "c1f0e3a2-0000-4000-8000-000000000002", cameraId: "cam-patio-a", zoneId: "z-patio-a", at: ago(12), type: "INTRUSAO", trackId: 5, ruleId: "restrita-patio-a", confidence: 0.91, evidenceRef: null, source: "RTSP", explanation: "Pessoa entrou na área restrita do pátio A.", review: "PENDENTE", reviewedAt: null, reviewReason: null },
  { id: "c1f0e3a2-0000-4000-8000-000000000003", cameraId: "cam-portaria-1", zoneId: "z-portaria-1", at: ago(31), type: "EPI_INDETERMINADO", trackId: 9, ruleId: "epi-portaria-1", confidence: 0.48, evidenceRef: null, source: "WEBCAM", explanation: "Colete não visível: pessoa de costas para a câmera.", review: "INDETERMINADO", reviewedAt: ago(25), reviewReason: "Ângulo ruim." },
  { id: "c1f0e3a2-0000-4000-8000-000000000004", cameraId: "cam-berco-101", zoneId: "z-berco-101", at: ago(58), type: "EPI_AUSENTE", trackId: 3, ruleId: "epi-berco-101", confidence: 0.79, evidenceRef: null, source: "ARQUIVO", explanation: "Pessoa sem colete na zona do berço 101.", review: "CONFIRMADO", reviewedAt: ago(50), reviewReason: "Orientado no local." },
];

export const visionEventsService = {
  available: () => isReal("spring"),
  async list(): Promise<VisionEvent[]> {
    if (!isReal("spring")) return mock(MOCK);
    return (await call<EventoOut[]>("spring", "/v1/eventos?limite=100")).map(toEvent);
  },
  async review(id: string, status: Exclude<VisionReview, "PENDENTE">, motivo: string, actor: Actor): Promise<VisionEvent> {
    assertCan(actor, "epi:handle");
    if (!isReal("spring")) {
      const ev = MOCK.find((e) => e.id === id);
      if (!ev) throw new Error("Evento não encontrado.");
      Object.assign(ev, { review: status, reviewedAt: new Date().toISOString(), reviewReason: motivo || null });
      return mock(ev);
    }
    const body = JSON.stringify({ status, motivo: motivo || null });
    return toEvent(await call<EventoOut>("spring", `/v1/eventos/${encodeURIComponent(id)}/revisao`, { method: "PATCH", body }));
  },
};
