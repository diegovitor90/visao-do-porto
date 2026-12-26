import { call } from "../backend";

/** Ponte da câmera (epi_integration/app/camera_api.py): um quadro entra, o resultado do fluxo de EPI sai. */
export interface WebcamPerson {
  track_id: string;
  employee_id: string | null;
  bbox: [number, number, number, number] | null;
  ppe: Record<string, { status: string; confidence: number }>;
  overall_status: string | null;
  incidents: { action: string; incident_id: string }[];
}
export interface WebcamResult {
  camera_id: string;
  area: string;
  width: number;
  height: number;
  demo_identity: boolean;
  services: Record<string, string>;
  persons: WebcamPerson[];
}

export const WEBCAM_ID = "WEBCAM-01";

export const webcamService = {
  send(imageBase64: string, signal: AbortSignal): Promise<WebcamResult> {
    return call<WebcamResult>("camera", "/frames", {
      method: "POST",
      body: JSON.stringify({ camera_id: WEBCAM_ID, image_base64: imageBase64 }),
      signal,
    });
  },
};
