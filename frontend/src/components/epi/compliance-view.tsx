import type { ComplianceReport } from "@/types/epi";
import type { Lookups } from "@/services/lookups";
import { Card, Tray } from "@/components/ui/surface";
import { MetaLabel, MicroLabel, SectionTitle } from "@/components/ui/typography";
import { EPI_LABEL, pct } from "@/lib/epi-labels";
import { cn } from "@/lib/utils";

/**
 * Item 7: conformidade por hora do turno (hipótese da fadiga).
 * Paleta categórica (4 turnos) validada pelo dataviz/validate_palette.js nos dois temas.
 * Contraste < 3:1 em 2 cores no claro → rótulos diretos + tabela.
 */
const SHIFT_COLOR: Record<string, { stroke: string; fill: string; dot: string }> = {
  A: { stroke: "stroke-[#2a78d6] dark:stroke-[#3987e5]", fill: "fill-[#2a78d6] dark:fill-[#3987e5]", dot: "bg-[#2a78d6] dark:bg-[#3987e5]" },
  B: { stroke: "stroke-[#eb6834] dark:stroke-[#d95926]", fill: "fill-[#eb6834] dark:fill-[#d95926]", dot: "bg-[#eb6834] dark:bg-[#d95926]" },
  C: { stroke: "stroke-[#1baf7a] dark:stroke-[#199e70]", fill: "fill-[#1baf7a] dark:fill-[#199e70]", dot: "bg-[#1baf7a] dark:bg-[#199e70]" },
  D: { stroke: "stroke-[#eda100] dark:stroke-[#c98500]", fill: "fill-[#eda100] dark:fill-[#c98500]", dot: "bg-[#eda100] dark:bg-[#c98500]" },
};
// Rampa sequencial azul (claro → escuro).
const SEQ = ["#cde2fb", "#b7d3f6", "#9ec5f4", "#86b6ef", "#6da7ec", "#5598e7", "#3987e5", "#2a78d6", "#256abf", "#1c5cab", "#184f95", "#104281"];

const W = 640;
const H = 260;
const PAD = { l: 44, r: 64, t: 16, b: 34 };
const HOURS = [1, 2, 3, 4, 5, 6];

function scales(maxY: number) {
  const x = (h: number) => PAD.l + ((h - 1) / 5) * (W - PAD.l - PAD.r);
  const y = (v: number) => H - PAD.b - (v / maxY) * (H - PAD.t - PAD.b);
  return { x, y };
}

function niceMax(v: number) {
  const step = 0.05;
  return Math.max(step, Math.ceil(v / step) * step);
}

function Axes({ maxY, x, y }: { maxY: number; x: (h: number) => number; y: (v: number) => number }) {
  const ticks = [0, maxY / 2, maxY];
  return (
    <g>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} className="stroke-foreground/10" strokeWidth="1" />
          <text x={PAD.l - 8} y={y(t) + 4} textAnchor="end" className="fill-muted-foreground font-mono text-[10px]">{pct(t, 0)}</text>
        </g>
      ))}
      {HOURS.map((h) => (
        <text key={h} x={x(h)} y={H - 12} textAnchor="middle" className="fill-muted-foreground font-mono text-[10px]">{h}ª h</text>
      ))}
    </g>
  );
}

export function ComplianceView({ report, lookups }: { report: ComplianceReport; lookups: Lookups }) {
  const { trend } = report;
  const maxHour = niceMax(Math.max(...report.byHour.map((h) => h.high)));
  const s1 = scales(maxHour);
  const maxShift = niceMax(Math.max(...report.byShift.flatMap((s) => s.hours.map((h) => h.rate))));
  const s2 = scales(maxShift);
  const maxHeat = Math.max(...report.heatmap.map((c) => c.rate), 0.0001);
  const heatAreas = [...new Set(report.heatmap.map((c) => c.areaId))];
  const first = report.byHour[0];
  const last = report.byHour[5];

  const verdictText =
    trend.verdict === "aumenta"
      ? "A não conformidade aumenta ao longo do turno"
      : trend.verdict === "diminui"
        ? "A não conformidade diminui ao longo do turno"
        : "Sem diferença clara ao longo do turno";

  return (
    <div className="flex flex-col gap-10">
      {/* Conclusão */}
      <Tray className="grid gap-2 md:grid-cols-[1.4fr_1fr_1fr]">
        <Card className={cn("p-5", trend.verdict === "aumenta" && "shadow-[0_0_0_1px_rgb(244_63_94/0.35)]")}>
          <MicroLabel>Conclusão</MicroLabel>
          <p className="mt-2 text-xl leading-tight font-[450] tracking-[-0.04em]">{verdictText}</p>
          <p className="mt-2 text-[13px] text-muted-foreground">
            Diferença entre 5ª–6ª h e 1ª–2ª h: <strong className="font-medium text-foreground">{trend.diff >= 0 ? "+" : ""}{(trend.diff * 100).toFixed(1).replace(".", ",")} p.p.</strong>{" "}
            (IC 95%: {(trend.low * 100).toFixed(1).replace(".", ",")} a {(trend.high * 100).toFixed(1).replace(".", ",")}). Só conclui "aumenta" quando o intervalo inteiro fica acima de zero.
          </p>
        </Card>
        <Card className="p-5">
          <MicroLabel>1ª hora</MicroLabel>
          <p className="mt-2 text-3xl leading-none font-[450] tracking-[-0.05em] tabular-nums">{pct(first.rate)}</p>
          <MetaLabel className="mt-2 block">IC {pct(first.low)}–{pct(first.high)} · n={first.n}</MetaLabel>
        </Card>
        <Card className="p-5">
          <MicroLabel>6ª hora</MicroLabel>
          <p className="mt-2 text-3xl leading-none font-[450] tracking-[-0.05em] tabular-nums">{pct(last.rate)}</p>
          <MetaLabel className="mt-2 block">IC {pct(last.low)}–{pct(last.high)} · n={last.n}</MetaLabel>
        </Card>
      </Tray>

      {/* Taxa por hora */}
      <section>
        <SectionTitle label="Todos os turnos" title="Não conformidade por hora do turno" />
        <Tray>
          <Card className="p-4">
            <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Taxa de não conformidade por hora do turno, com intervalo de confiança">
              <Axes maxY={maxHour} x={s1.x} y={s1.y} />
              {report.byHour.map((h) => (
                <g key={h.hour}>
                  <line x1={s1.x(h.hour)} x2={s1.x(h.hour)} y1={s1.y(h.low)} y2={s1.y(h.high)} className="stroke-foreground/40" strokeWidth="2" strokeLinecap="round" />
                  <rect x={s1.x(h.hour) - 14} y={s1.y(h.rate)} width="28" height={H - PAD.b - s1.y(h.rate)} rx="4" className="fill-primary/80" />
                  <text x={s1.x(h.hour)} y={s1.y(h.high) - 6} textAnchor="middle" className="fill-foreground font-mono text-[10px]">{pct(h.rate)}</text>
                  <rect x={s1.x(h.hour) - 30} y={PAD.t} width="60" height={H - PAD.t - PAD.b} fill="transparent">
                    <title>{`${h.hour}ª hora: ${pct(h.rate)} (IC 95% ${pct(h.low)} a ${pct(h.high)}), ${h.n} observações`}</title>
                  </rect>
                </g>
              ))}
            </svg>
            <p className="px-1 pt-1 text-[11px] text-muted-foreground">Barra = taxa. Traço vertical = margem de erro (IC 95%, Wilson). Passe o mouse para ver os números.</p>
          </Card>
        </Tray>
      </section>

      {/* 4 turnos */}
      <section>
        <SectionTitle label="Comparação" title="Os 4 turnos, hora a hora" />
        <Tray className="grid gap-2 xl:grid-cols-[1.5fr_1fr]">
          <Card className="p-4">
            <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1 px-1" aria-label="Legenda">
              {report.shifts.map((s) => (
                <li key={s.id} className="flex items-center gap-1.5 text-[12px]">
                  <span className={cn("size-2.5 rounded-full", SHIFT_COLOR[s.id]?.dot)} aria-hidden />
                  {s.label} <span className="text-muted-foreground">{s.start}–{s.end}</span>
                </li>
              ))}
            </ul>
            <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Taxa por hora em cada turno">
              <Axes maxY={maxShift} x={s2.x} y={s2.y} />
              {report.byShift.map((s) => {
                const c = SHIFT_COLOR[s.shiftId];
                const pts = s.hours.map((h) => `${s2.x(h.hour)},${s2.y(h.rate)}`).join(" ");
                const end = s.hours[5];
                return (
                  <g key={s.shiftId}>
                    <polyline points={pts} fill="none" className={c?.stroke} strokeWidth="2" strokeLinejoin="round" />
                    {s.hours.map((h) => (
                      <circle key={h.hour} cx={s2.x(h.hour)} cy={s2.y(h.rate)} r="4" className={cn(c?.fill, "stroke-muted")} strokeWidth="2">
                        <title>{`Turno ${s.shiftId}, ${h.hour}ª h: ${pct(h.rate)} (IC ${pct(h.low)}–${pct(h.high)})`}</title>
                      </circle>
                    ))}
                    <text x={s2.x(6) + 10} y={s2.y(end.rate) + 4} className="fill-foreground font-mono text-[11px]">{s.shiftId} {pct(end.rate, 0)}</text>
                  </g>
                );
              })}
            </svg>
          </Card>
          <Card className="p-4">
            <table className="w-full text-left text-[13px]">
              <caption className="sr-only">Taxa por turno</caption>
              <thead>
                <tr className="border-b border-border/80">
                  {["Turno", "Taxa", "IC 95%", "n"].map((h) => (
                    <th key={h} className="px-2 py-2 font-mono text-[10px] font-normal tracking-wider text-muted-foreground uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {report.byShift.map((s) => {
                  const meta = report.shifts.find((x) => x.id === s.shiftId);
                  return (
                    <tr key={s.shiftId} className="border-t border-border/60">
                      <td className="px-2 py-2">
                        <span className="flex items-center gap-2"><span className={cn("size-2 rounded-full", SHIFT_COLOR[s.shiftId]?.dot)} aria-hidden />{meta?.label}</span>
                      </td>
                      <td className="px-2 py-2 font-mono tabular-nums">{pct(s.rate)}</td>
                      <td className="px-2 py-2 font-mono text-xs tabular-nums text-muted-foreground">{pct(s.low)}–{pct(s.high)}</td>
                      <td className="px-2 py-2 font-mono text-xs tabular-nums text-muted-foreground">{s.n}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        </Tray>
      </section>

      {/* Mapa de calor */}
      <section>
        <SectionTitle label="Onde e quando" title="Mapa de calor por área e hora" />
        <Tray>
          <Card className="overflow-x-auto p-4">
            <table className="w-full min-w-[560px] border-separate border-spacing-0.5 text-center">
              <caption className="sr-only">Taxa de não conformidade por área e hora do turno</caption>
              <thead>
                <tr>
                  <th className="px-2 py-1 text-left font-mono text-[10px] font-normal tracking-wider text-muted-foreground uppercase">Área</th>
                  {HOURS.map((h) => (
                    <th key={h} className="px-2 py-1 font-mono text-[10px] font-normal tracking-wider text-muted-foreground uppercase">{h}ª h</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {heatAreas.map((areaId) => (
                  <tr key={areaId}>
                    <th scope="row" className="px-2 py-1 text-left text-[13px] font-normal whitespace-nowrap">{lookups.areas[areaId]?.name ?? areaId}</th>
                    {HOURS.map((h) => {
                      const c = report.heatmap.find((x) => x.areaId === areaId && x.hour === h);
                      const idx = Math.min(SEQ.length - 1, Math.round(((c?.rate ?? 0) / maxHeat) * (SEQ.length - 1)));
                      return (
                        <td key={h} title={`${lookups.areas[areaId]?.name}, ${h}ª h: ${pct(c?.rate ?? 0)} (n=${c?.n ?? 0})`} className="rounded-md px-2 py-2 font-mono text-[11px] tabular-nums" style={{ background: SEQ[idx], color: idx >= 7 ? "#fff" : "#0b1f33" }}>
                          {pct(c?.rate ?? 0, 0)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-3 flex items-center gap-2 px-2">
              <MetaLabel>Menor</MetaLabel>
              <span className="h-2 w-40 rounded-full" style={{ background: `linear-gradient(90deg, ${SEQ[0]}, ${SEQ[SEQ.length - 1]})` }} aria-hidden />
              <MetaLabel>Maior</MetaLabel>
            </div>
          </Card>
        </Tray>
      </section>

      {/* EPIs que mais faltam */}
      <section>
        <SectionTitle label="O que falta" title="EPIs que mais faltam em cada hora" />
        <Tray className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
          {report.topMissing.map((h) => {
            const top = h.items[0]?.count ?? 1;
            return (
              <Card key={h.hour} className="p-4">
                <MicroLabel>{h.hour}ª hora</MicroLabel>
                <ol className="mt-3 flex flex-col gap-2">
                  {h.items.map((it) => (
                    <li key={it.item}>
                      <div className="flex justify-between gap-2 text-[12px]"><span className="truncate">{EPI_LABEL[it.item]}</span><span className="font-mono tabular-nums text-muted-foreground">{it.count}</span></div>
                      <div className="mt-1 h-1 overflow-hidden rounded-full bg-foreground/10"><div className="h-full rounded-full bg-primary" style={{ width: `${(it.count / top) * 100}%` }} /></div>
                    </li>
                  ))}
                </ol>
              </Card>
            );
          })}
        </Tray>
      </section>
    </div>
  );
}
