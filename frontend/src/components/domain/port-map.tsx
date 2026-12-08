"use client";

import Link from "next/link";
import { useState } from "react";
import type { Area, Camera } from "@/types/domain";
import { cn } from "@/lib/utils";

export type AreaStatus = "critico" | "atencao" | "ok";

const W = 1000;
const H = 560;

function centroid(poly: [number, number][]): [number, number] {
  const x = poly.reduce((s, p) => s + p[0], 0) / poly.length;
  const y = poly.reduce((s, p) => s + p[1], 0) / poly.length;
  return [x, y];
}

function style(a: Area, status: AreaStatus | undefined, selected: boolean) {
  if (status === "critico") return { fill: "rgb(244 63 94 / 0.16)", stroke: "rgb(251 113 133)", label: "fill-rose-700 dark:fill-rose-300" };
  if (status === "atencao") return { fill: "rgb(251 191 36 / 0.12)", stroke: "rgb(251 191 36 / 0.85)", label: "fill-amber-700 dark:fill-amber-200" };
  const base = a.level === "restrito" ? "url(#hatch)" : a.level === "controlado" ? "rgb(var(--fg-rgb) / 0.05)" : "rgb(var(--fg-rgb) / 0.025)";
  return { fill: base, stroke: selected ? "rgb(var(--fg-rgb) / 0.85)" : "rgb(var(--fg-rgb) / 0.16)", label: "fill-foreground" };
}

/**
 * Mapa esquemático do porto. Usado no dashboard (links), em Áreas (seleção) e como fundo no cadastro de área.
 * Na integração, troque os polígonos pelos do GIS do porto mantendo o viewBox.
 */
export function PortMap({
  areas,
  cameras = [],
  status = {},
  selectedId,
  onSelect,
  hrefBase,
  className,
}: {
  areas: Area[];
  cameras?: Camera[];
  status?: Record<string, AreaStatus>;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  /** Ex.: "/areas?area=" (string, pois vem de Server Component). */
  hrefBase?: string;
  className?: string;
}) {
  const [hover, setHover] = useState<string | null>(null);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={cn("h-auto w-full select-none", className)} role="img" aria-label="Mapa das áreas do porto">
      <defs>
        <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="8" height="8" fill="rgb(var(--fg-rgb) / 0.03)" />
          <line x1="0" y1="0" x2="0" y2="8" stroke="rgb(244 63 94 / 0.22)" strokeWidth="2" />
        </pattern>
        <pattern id="waves" width="40" height="12" patternUnits="userSpaceOnUse">
          <path d="M0 6 Q10 0 20 6 T40 6" fill="none" stroke="rgb(125 211 252 / 0.12)" strokeWidth="1" />
        </pattern>
      </defs>

      <rect x="0" y="0" width={W} height="100" fill="rgb(56 189 248 / 0.05)" />
      <rect x="0" y="0" width={W} height="100" fill="url(#waves)" />
      <text x="24" y="34" className="fill-sky-700/70 dark:fill-sky-200/60 font-mono text-[13px] tracking-widest uppercase">Baía de São Marcos</text>
      <line x1="40" y1="108" x2="980" y2="108" stroke="rgb(var(--fg-rgb) / 0.25)" strokeDasharray="2 6" />

      {areas.map((a) => {
        const st = status[a.id];
        const s = style(a, st, selectedId === a.id || hover === a.id);
        const [cx, cy] = centroid(a.polygon);
        const shape = (
          <g
            key={a.id}
            onMouseEnter={() => setHover(a.id)}
            onMouseLeave={() => setHover(null)}
            onClick={onSelect ? () => onSelect(a.id) : undefined}
            className={cn((onSelect || hrefBase) && "cursor-pointer")}
          >
            <polygon
              points={a.polygon.map((p) => p.join(",")).join(" ")}
              fill={s.fill}
              stroke={s.stroke}
              strokeWidth={selectedId === a.id ? 2 : 1}
              className="transition-[stroke] duration-150"
            />
            {st === "critico" && (
              <circle cx={a.polygon[0][0] + 14} cy={a.polygon[0][1] + 14} r="5" className="animate-pulse-soft fill-rose-400" />
            )}
            <text x={cx} y={cy - 4} textAnchor="middle" className={cn("text-[15px] font-medium", s.label)}>
              {a.name}
            </text>
            <text x={cx} y={cy + 16} textAnchor="middle" className="fill-muted-foreground font-mono text-[11px] tracking-wider uppercase">
              {a.code} · {a.occupancy}/{a.capacity}
            </text>
          </g>
        );
        if (hrefBase) {
          return (
            <Link key={a.id} href={`${hrefBase}${a.id}`} aria-label={`${a.name}, ${a.level}`}>
              {shape}
            </Link>
          );
        }
        return shape;
      })}

      {cameras.map((c) => {
        const area = areas.find((a) => a.id === c.areaId);
        if (!area) return null;
        const idx = area.cameraIds.indexOf(c.id);
        const [x0, y0] = area.polygon[2];
        const x = x0 - 16 - idx * 18;
        const y = y0 - 14;
        return (
          <g key={c.id}>
            <rect x={x - 6} y={y - 5} width="12" height="10" rx="2" fill={c.status === "online" ? "rgb(52 211 153 / 0.9)" : "rgb(161 161 161 / 0.6)"} />
            <title>{`${c.code} · ${c.status}`}</title>
          </g>
        );
      })}
    </svg>
  );
}

export function MapLegend() {
  const items = [
    { cls: "bg-foreground/10", label: "Controlada" },
    { cls: "bg-[repeating-linear-gradient(45deg,rgb(244_63_94/0.4)_0_2px,transparent_2px_6px)]", label: "Restrita" },
    { cls: "bg-amber-400/60", label: "Atenção" },
    { cls: "bg-rose-400", label: "Crítico" },
    { cls: "bg-emerald-400", label: "Câmera online" },
  ];
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5">
          <span className={cn("size-2.5 rounded-sm", i.cls)} aria-hidden />
          <span className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">{i.label}</span>
        </li>
      ))}
    </ul>
  );
}
