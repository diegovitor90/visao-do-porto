/** Junta classes condicionais (sem dependência externa). */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

const TZ = "America/Sao_Paulo";

const timeFmt = new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
const dateFmt = new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric" });
const dateTimeFmt = new Intl.DateTimeFormat("pt-BR", {
  timeZone: TZ,
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

export const fmt = {
  time: (iso: string) => timeFmt.format(new Date(iso)),
  date: (iso: string) => dateFmt.format(new Date(iso)),
  dateTime: (iso: string) => dateTimeFmt.format(new Date(iso)),
};

/** "há 3 min" relativo a um instante de referência (vindo do servidor, evita hidratação divergente). */
export function relative(iso: string, nowMs: number): string {
  const diff = Math.max(0, Math.round((nowMs - new Date(iso).getTime()) / 60_000));
  if (diff < 1) return "agora";
  if (diff < 60) return `há ${diff} min`;
  const h = Math.floor(diff / 60);
  if (h < 24) return `há ${h} h`;
  return `há ${Math.floor(h / 24)} d`;
}

export const WEEKDAYS_SHORT = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"] as const;

export function daysLabel(days: number[]): string {
  const sorted = [...days].sort((a, b) => a - b);
  if (sorted.length === 7) return "todos os dias";
  if (sorted.join() === "1,2,3,4,5") return "seg a sex";
  if (sorted.join() === "1,2,3,4,5,6") return "seg a sáb";
  return sorted.map((d) => WEEKDAYS_SHORT[d]).join(", ");
}

export function initials(name: string): string {
  const p = name.trim().split(/\s+/);
  return ((p[0]?.[0] ?? "") + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase();
}

export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}
