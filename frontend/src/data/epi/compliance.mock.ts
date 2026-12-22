import type { ComplianceCell, EpiItem } from "@/types/epi";

/**
 * DADOS SIMULADOS de conformidade por turno x hora x área.
 * `effect` = aumento da não conformidade por hora de turno (0 = sem efeito de fadiga).
 * Gerador determinístico (mesma semente = mesmos números), para a tela não "piscar".
 */
export const SHIFTS = [
  { id: "A", label: "Turno A", start: "00:00", end: "06:00" },
  { id: "B", label: "Turno B", start: "06:00", end: "12:00" },
  { id: "C", label: "Turno C", start: "12:00", end: "18:00" },
  { id: "D", label: "Turno D", start: "18:00", end: "24:00" },
];

const AREAS: { id: string; base: number }[] = [
  { id: "a_b98", base: 0.16 },
  { id: "a_b99", base: 0.08 },
  { id: "a_b101", base: 0.09 },
  { id: "a_b102", base: 0.07 },
  { id: "a_b105", base: 0.1 },
  { id: "a_b106", base: 0.06 },
  { id: "a_tegram", base: 0.12 },
  { id: "a_tpsl", base: 0.11 },
  { id: "a_iqi16", base: 0.13 },
  { id: "a_liq", base: 0.05 },
];

const SHIFT_BIAS: Record<string, number> = { A: 0.03, B: 0, C: 0.015, D: 0.01 };
const ITEMS: EpiItem[] = ["capacete", "colete", "oculos", "luva", "botina", "protetor_auricular", "mascara"];

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function simulateCells(effect = 0.025, seed = 20261029): ComplianceCell[] {
  const r = rng(seed);
  const cells: ComplianceCell[] = [];
  for (const s of SHIFTS) {
    for (let hour = 1; hour <= 6; hour++) {
      for (const a of AREAS) {
        const p = Math.min(0.9, a.base + SHIFT_BIAS[s.id] + effect * (hour - 1));
        const observed = 40 + Math.floor(r() * 50);
        let nonCompliant = 0;
        for (let i = 0; i < observed; i++) if (r() < p) nonCompliant++;
        // Quem falta: no fim do turno (com efeito), capacete e luva pesam mais (calor/cansaço).
        const late = effect > 0 ? (hour - 1) / 5 : 0;
        const w: Record<EpiItem, number> = {
          capacete: 1 + 2 * late, colete: 0.6, oculos: 1.4 - 0.6 * late, luva: 1 + 1.5 * late,
          botina: 0.4, protetor_auricular: 1.2, mascara: a.id === "a_iqi16" || a.id === "a_tegram" ? 1.8 : 0.5, cinto: 0,
        };
        const total = ITEMS.reduce((acc, it) => acc + w[it], 0);
        const missing: Partial<Record<EpiItem, number>> = {};
        for (let i = 0; i < nonCompliant; i++) {
          let x = r() * total;
          for (const it of ITEMS) {
            x -= w[it];
            if (x <= 0) {
              missing[it] = (missing[it] ?? 0) + 1;
              break;
            }
          }
        }
        cells.push({ shiftId: s.id, hour, areaId: a.id, observed, nonCompliant, missing });
      }
    }
  }
  return cells;
}
