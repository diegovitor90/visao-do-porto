import type { ComplianceCell, ComplianceReport, EpiItem, RateCI } from "@/types/epi";

const Z = 1.96; // IC de 95%

/** Intervalo de Wilson para proporção (funciona bem com n pequeno e taxas baixas). */
export function wilson(k: number, n: number): RateCI {
  if (n === 0) return { rate: 0, low: 0, high: 0, n: 0 };
  const p = k / n;
  const den = 1 + (Z * Z) / n;
  const center = (p + (Z * Z) / (2 * n)) / den;
  const half = (Z * Math.sqrt((p * (1 - p)) / n + (Z * Z) / (4 * n * n))) / den;
  return { rate: p, low: Math.max(0, center - half), high: Math.min(1, center + half), n };
}

/** Diferença de proporções (p2 - p1) com IC de 95% (Wald). */
export function diffCI(k1: number, n1: number, k2: number, n2: number) {
  const p1 = k1 / n1;
  const p2 = k2 / n2;
  const se = Math.sqrt((p1 * (1 - p1)) / n1 + (p2 * (1 - p2)) / n2);
  const diff = p2 - p1;
  return { diff, low: diff - Z * se, high: diff + Z * se };
}

function sum(cells: ComplianceCell[]) {
  return cells.reduce((a, c) => ({ k: a.k + c.nonCompliant, n: a.n + c.observed }), { k: 0, n: 0 });
}

/**
 * Monta o relatório a partir das células brutas.
 * A conclusão só diz "aumenta" quando o IC da diferença (fim - início do turno) fica todo acima de zero.
 * Com o efeito simulado zerado, o resultado tende a "sem diferença clara": a análise não inventa padrão.
 */
export function buildComplianceReport(
  cells: ComplianceCell[],
  shifts: ComplianceReport["shifts"],
  opts: { simulated: boolean; scheduleConfirmed: boolean },
): ComplianceReport {
  const hours = [1, 2, 3, 4, 5, 6];
  const byHour = hours.map((h) => {
    const s = sum(cells.filter((c) => c.hour === h));
    return { hour: h, ...wilson(s.k, s.n) };
  });
  const byShift = shifts.map((sh) => {
    const mine = cells.filter((c) => c.shiftId === sh.id);
    const s = sum(mine);
    return {
      shiftId: sh.id,
      ...wilson(s.k, s.n),
      hours: hours.map((h) => {
        const x = sum(mine.filter((c) => c.hour === h));
        return { hour: h, ...wilson(x.k, x.n) };
      }),
    };
  });
  const areaIds = [...new Set(cells.map((c) => c.areaId))];
  const heatmap = areaIds.flatMap((areaId) =>
    hours.map((h) => {
      const s = sum(cells.filter((c) => c.areaId === areaId && c.hour === h));
      return { areaId, hour: h, rate: s.n ? s.k / s.n : 0, n: s.n };
    }),
  );
  const topMissing = hours.map((h) => {
    const acc: Partial<Record<EpiItem, number>> = {};
    for (const c of cells.filter((x) => x.hour === h)) {
      for (const [it, v] of Object.entries(c.missing) as [EpiItem, number][]) acc[it] = (acc[it] ?? 0) + v;
    }
    const items = (Object.entries(acc) as [EpiItem, number][])
      .map(([item, count]) => ({ item, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 3);
    return { hour: h, items };
  });
  const start = sum(cells.filter((c) => c.hour <= 2));
  const end = sum(cells.filter((c) => c.hour >= 5));
  const d = diffCI(start.k, start.n, end.k, end.n);
  const verdict = d.low > 0 ? "aumenta" : d.high < 0 ? "diminui" : "sem_diferenca";
  return { simulated: opts.simulated, scheduleConfirmed: opts.scheduleConfirmed, shifts, byHour, byShift, heatmap, topMissing, trend: { ...d, verdict } };
}
