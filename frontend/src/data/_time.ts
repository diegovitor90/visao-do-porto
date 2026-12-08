/**
 * Helpers de tempo para gerar datas relativas ao "agora" nos mocks.
 * Rodam no servidor (Server Components); o cliente recebe as strings prontas,
 * evitando divergência de hidratação.
 */
export function minutesAgo(min: number): string {
  return new Date(Date.now() - min * 60_000).toISOString();
}

export function hoursFromNow(h: number): string {
  return new Date(Date.now() + h * 3_600_000).toISOString();
}

export function daysFromNow(d: number): string {
  return new Date(Date.now() + d * 86_400_000).toISOString();
}
