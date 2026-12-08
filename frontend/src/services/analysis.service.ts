import { assertCan, type Actor } from "@/lib/auth/guard";
import { ApiError } from "./_client";
import { call, isReal } from "./backend";

/**
 * Análise de uma imagem pela Vision API (backend/fastapi).
 * Modo "pessoas": YOLO11n em /vision/analyze. Modo "epi": modelo de EPI em /vision/analyze/ppe.
 */
export type AnalysisMode = "pessoas" | "epi";
export interface Detection {
  classId: number;
  className: string;
  confidence: number;
  box: { x1: number; y1: number; x2: number; y2: number };
}
export interface Analysis {
  filename: string;
  width: number;
  height: number;
  model: string;
  performed: boolean;
  message: string;
  detections: Detection[];
}

interface AnalyzeOut {
  filename: string;
  width: number;
  height: number;
  status: string;
  inference_performed: boolean;
  model: string;
  message: string;
  detections: { class_id: number; class_name: string; confidence: number; bbox: { x1: number; y1: number; x2: number; y2: number } }[];
}

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const analysisService = {
  available: () => isReal("vision"),
  async analyze(file: File, actor: Actor, mode: AnalysisMode = "pessoas"): Promise<Analysis> {
    assertCan(actor, "vision:analyze");
    if (!["image/jpeg", "image/png"].includes(file.type)) throw new ApiError(415, "Envie JPEG ou PNG.");
    if (file.size > MAX_IMAGE_BYTES) throw new ApiError(413, "Imagem acima de 5 MB.");
    if (!isReal("vision")) throw new ApiError(501, "Vision API não configurada (VISION_API_URL).");
    const fd = new FormData();
    fd.append("file", file, file.name);
    const r = await call<AnalyzeOut>("vision", mode === "epi" ? "/vision/analyze/ppe" : "/vision/analyze", { method: "POST", body: fd });
    return {
      filename: r.filename,
      width: r.width,
      height: r.height,
      model: r.model,
      performed: r.inference_performed,
      message: r.message,
      detections: r.detections.map((d) => ({ classId: d.class_id, className: d.class_name, confidence: d.confidence, box: d.bbox })),
    };
  },
};
