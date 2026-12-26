import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";
// Backends ligados: só os NOMES vão para o navegador (os endereços ficam no servidor).
// O navegador fala apenas com o próprio Next (/api/b/...), então connect-src fica em 'self'.
const BACKEND_ENV: Record<string, string> = {
  spring: "SPRING_API_URL", vision: "VISION_API_URL", auth: "EPI_AUTH_URL", ppe: "EPI_PPE_URL",
  identity: "EPI_IDENTITY_URL", fusion: "EPI_FUSION_URL", rules: "EPI_RULES_URL",
  incident: "EPI_INCIDENT_URL", alerts: "EPI_ALERTS_URL", tracker: "EPI_TRACKER_URL",
  camera: "EPI_CAMERA_URL",
};
const realBackends = Object.entries(BACKEND_ENV).filter(([, env]) => !!process.env[env]).map(([name]) => name).join(",");

// Content Security Policy.
// Em desenvolvimento o Next precisa de 'unsafe-eval' (React Refresh).
// Ao ir para produção, troque 'unsafe-inline' de script por nonce gerado no middleware.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "media-src 'self' blob:",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Câmera liberada só para a própria origem (captura biométrica no cadastro).
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(isDev
    ? []
    : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]),
];

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_REAL_BACKENDS: realBackends },
  poweredByHeader: false,
  // Esconde o botão "N" (Next.js Dev Tools) que só aparece em npm run dev.
  devIndicators: false,
  reactStrictMode: true,
  // `npm run dev` usa Turbopack (bem mais rápido) e ignora este bloco.
  // Só vale para `npm run dev:webpack`: verifica os arquivos a cada 1 s, útil no Windows
  // quando os arquivos são gravados por fora do editor.
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        ...config.watchOptions,
        poll: 1000,
        aggregateTimeout: 300,
        // Varre só o código do projeto. Sem isso o polling percorre o node_modules inteiro e trava a máquina.
        ignored: ["**/node_modules/**", "**/.next/**", "**/.git/**"],
      };
    }
    return config;
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
