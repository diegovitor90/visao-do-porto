/** Evita open redirect: só aceita caminhos internos ("/x"), nunca "//host" ou URLs absolutas. */
export function safeNext(next: string | null | undefined, fallback = "/dashboard"): string {
  if (!next || typeof next !== "string") return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  if (next.startsWith("/api") || next.startsWith("/login")) return fallback;
  return next;
}
