import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { getSession } from "@/lib/auth/server";
import { can, type Permission } from "@/lib/auth/permissions";
import { isSameOrigin } from "@/lib/auth/same-origin";
import { isBackendName, type BackendName } from "@/lib/backend/registry";
import { UPSTREAM_COOKIE, safePath, tokenFor, upstreamFetch } from "@/lib/backend/upstream";

export const runtime = "nodejs";

/**
 * Proxy do navegador para os backends.
 * 1. Exige sessão válida (o middleware já barra quem não tem).
 * 2. Mutação só da própria origem (CSRF).
 * 3. Permissão por serviço: leitura e escrita separadas (RBAC do front).
 *    O backend AINDA confere o token dele: isto é defesa em profundidade, não substitui.
 * 4. Corpo até 6 MiB, timeout de 10 s, só repassa cabeçalhos necessários.
 */
const READ: Record<BackendName, Permission[]> = {
  spring: ["people:view"],
  vision: ["vision:analyze"],
  auth: ["users:manage"],
  ppe: ["vision:config"],
  identity: ["review:handle"],
  fusion: ["epi:view", "live:view"],
  rules: ["epi:view"],
  incident: ["epi:view", "self:view"],
  alerts: ["epi:view"],
  tracker: ["epi:view", "live:view", "cameras:edit"],
  camera: ["live:view"],
};
const WRITE: Record<BackendName, Permission[]> = {
  spring: ["people:edit"],
  vision: ["vision:analyze"],
  auth: ["users:manage"],
  ppe: ["vision:config"],
  identity: ["review:handle"],
  fusion: ["vision:config"],
  rules: ["epi:rules"],
  incident: ["epi:handle"],
  alerts: ["epi:handle"],
  tracker: ["cameras:edit", "epi:handle"],
  camera: ["live:view"],
};
const MAX_BODY = 6 * 1024 * 1024;

/** Rotas com permissão própria dentro de um serviço (o resto usa READ/WRITE acima). */
function permsFor(service: BackendName, path: string, isRead: boolean): Permission[] {
  if (service === "spring" && path.startsWith("/v1/eventos")) return isRead ? ["epi:view"] : ["epi:handle"];
  if (service === "vision" && isRead && path.startsWith("/evidencias/")) return ["epi:view"];
  return (isRead ? READ : WRITE)[service];
}

async function handle(req: NextRequest, ctx: { params: Promise<{ service: string; path: string[] }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "não autenticado" }, { status: 401 });

  const { service, path } = await ctx.params;
  if (!isBackendName(service)) return NextResponse.json({ error: "Serviço desconhecido." }, { status: 404 });

  const isRead = req.method === "GET" || req.method === "HEAD";
  if (!isRead && !isSameOrigin(req)) return NextResponse.json({ error: "Origem inválida." }, { status: 403 });
  const p = safePath("/" + path.map(encodeURIComponent).join("/"));
  if (!p) return NextResponse.json({ error: "Caminho inválido." }, { status: 400 });

  const needed = permsFor(service, p, isRead);
  if (!needed.some((x) => can(session.role, x))) return NextResponse.json({ error: "Sem permissão." }, { status: 403 });

  let body: ArrayBuffer | undefined;
  if (!isRead) {
    const len = Number(req.headers.get("content-length") ?? "0");
    if (len > MAX_BODY) return NextResponse.json({ error: "Arquivo grande demais (máx. 6 MiB)." }, { status: 413 });
    body = await req.arrayBuffer();
    if (body.byteLength > MAX_BODY) return NextResponse.json({ error: "Arquivo grande demais (máx. 6 MiB)." }, { status: 413 });
  }

  const headers = new Headers();
  const ct = req.headers.get("content-type");
  if (ct) headers.set("Content-Type", ct);
  const token = await tokenFor(service, session, (await cookies()).get(UPSTREAM_COOKIE)?.value ?? null);

  const res = await upstreamFetch(service, p + req.nextUrl.search, { method: req.method, headers, body }, token);
  const out = new Headers({ "Cache-Control": "no-store" });
  const rct = res.headers.get("content-type");
  if (rct) out.set("Content-Type", rct);
  return new NextResponse(res.status === 204 ? null : await res.arrayBuffer(), { status: res.status, headers: out });
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
