/**
 * Camada de acesso a dados.
 * Hoje: devolve os mocks de src/data.
 * Amanhã: defina NEXT_PUBLIC_API_URL e cada service passa a chamar `http()`.
 * Nenhum componente importa src/data diretamente; só os services.
 */
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";
export const USE_MOCK = API_URL === "";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

/** Clona o mock para ninguém mutar a "fonte" por referência. */
export async function mock<T>(data: T, delayMs = 0): Promise<T> {
  if (delayMs > 0) await new Promise((r) => setTimeout(r, delayMs));
  return structuredClone(data);
}

export async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: "include", // cookie httpOnly vai junto; nunca token em localStorage
    headers: { "Content-Type": "application/json", Accept: "application/json", ...(init?.headers ?? {}) },
    cache: "no-store",
  });
  if (res.status === 401 && typeof window !== "undefined") {
    window.location.href = "/login?expirada=1";
  }
  if (!res.ok) throw new ApiError(res.status, `Falha ${res.status} em ${path}`);
  return (await res.json()) as T;
}

let seq = 0;
export function mockId(prefix: string): string {
  seq += 1;
  return `${prefix}_${Date.now().toString(36)}${seq}`;
}
