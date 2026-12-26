/**
 * Backends do projeto. Os endereços ficam SÓ no servidor (variáveis sem NEXT_PUBLIC_),
 * então o navegador nunca conhece as portas internas: ele fala com /api/b/<serviço>/...
 * e o Next repassa, já com a sessão conferida.
 *
 * Variável vazia = aquele serviço usa os dados de teste (src/data).
 * Cada URL termina no prefixo da API (ex.: http://127.0.0.1:8010/api/v1).
 */
export const BACKENDS = {
  spring: { env: "SPRING_API_URL", label: "Cadastro e eventos (Spring Boot)", example: "http://127.0.0.1:8080/api" },
  vision: { env: "VISION_API_URL", label: "Visão computacional (FastAPI)", example: "http://127.0.0.1:8100/api/v1" },
  auth: { env: "EPI_AUTH_URL", label: "Login (epi_auth)", example: "http://127.0.0.1:8006/api/v1" },
  ppe: { env: "EPI_PPE_URL", label: "Detecção de EPI (epi_ppe)", example: "http://127.0.0.1:8000/api/v1" },
  identity: { env: "EPI_IDENTITY_URL", label: "Identidade (epi_identity)", example: "http://127.0.0.1:8001/api/v1" },
  fusion: { env: "EPI_FUSION_URL", label: "Fusão de câmeras (epi_fusion)", example: "http://127.0.0.1:8002/api/v1" },
  rules: { env: "EPI_RULES_URL", label: "Regras (epi_rules)", example: "http://127.0.0.1:8003/api/v1" },
  incident: { env: "EPI_INCIDENT_URL", label: "Incidentes (epi_incident)", example: "http://127.0.0.1:8004/api/v1" },
  alerts: { env: "EPI_ALERTS_URL", label: "Alertas (epi_alerts)", example: "http://127.0.0.1:8005/api/v1" },
  tracker: { env: "EPI_TRACKER_URL", label: "Rastreadores e câmeras (epi_tracker)", example: "http://127.0.0.1:8010/api/v1" },
  camera: { env: "EPI_CAMERA_URL", label: "Câmera do navegador (epi_integration)", example: "http://127.0.0.1:8007/api/v1" },
} as const;

export type BackendName = keyof typeof BACKENDS;
export const BACKEND_NAMES = Object.keys(BACKENDS) as BackendName[];

export function isBackendName(v: string): v is BackendName {
  return (BACKEND_NAMES as string[]).includes(v);
}

/**
 * Quais serviços estão ligados. Vem de NEXT_PUBLIC_REAL_BACKENDS, que o next.config.ts
 * monta a partir das variáveis acima (só os NOMES vão para o navegador, nunca os endereços).
 */
const REAL = new Set((process.env.NEXT_PUBLIC_REAL_BACKENDS ?? "").split(",").filter(Boolean));

export function isReal(name: BackendName): boolean {
  return REAL.has(name);
}
