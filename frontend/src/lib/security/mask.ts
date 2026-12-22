/** Mascaramento de dados pessoais (LGPD): exibir o mínimo necessário. */

export function maskCpf(cpf: string): string {
  const d = cpf.replace(/\D/g, "");
  if (d.length !== 11) return "***.***.***-**";
  return `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**`;
}

export function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  if (!domain) return "***";
  return `${user.slice(0, 2)}***@${domain}`;
}

/** Esconde host e caminho do stream (pode conter credenciais em produção). */
export function maskStreamUrl(url: string): string {
  try {
    const u = new URL(url);
    const host = u.hostname.split(".").map((p, i) => (i < 2 ? p : "***")).join(".");
    return `${u.protocol}//${host}${u.port ? ":" + u.port : ""}/••••`;
  } catch {
    return "••••";
  }
}
