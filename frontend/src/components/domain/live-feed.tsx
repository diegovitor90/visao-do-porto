"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Passage } from "@/types/domain";
import type { Lookups } from "@/services/lookups";
import { Avatar } from "@/components/ui/avatar";
import { MicroLabel } from "@/components/ui/typography";
import { cn, fmt } from "@/lib/utils";

/**
 * Feed de passagens. Hoje simula novos eventos a cada 7s.
 * Integração: substituir o setInterval por EventSource("/api/stream/passages") ou WebSocket.
 */
export function LiveFeed({ initial, lookups, limit = 7 }: { initial: Passage[]; lookups: Lookups; limit?: number }) {
  const [items, setItems] = useState(initial.slice(0, limit));
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const pool = initial.filter((p) => p.result === "ok" && p.personId);
    if (!pool.length) return;
    const t = window.setInterval(() => {
      const base = pool[Math.floor(Math.random() * pool.length)];
      const next: Passage = { ...base, id: `live_${Date.now()}`, at: new Date().toISOString() };
      setItems((prev) => [next, ...prev].slice(0, limit));
    }, 7000);
    return () => window.clearInterval(t);
  }, [initial, limit, paused]);

  return (
    <div className="flex flex-col" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <ul aria-live="polite" aria-relevant="additions" className="flex flex-col">
        {items.map((p) => {
          const person = p.personId ? lookups.people[p.personId] : null;
          const area = lookups.areas[p.areaId];
          const alert = p.result === "alerta";
          return (
            <li key={p.id} className="animate-feed border-t border-border/60 first:border-t-0">
              <Link
                href={person ? `/pessoas/${person.id}` : "/alertas"}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 outline-none transition-colors duration-150 hover:bg-white/[0.03] focus-visible:ring-2 focus-visible:ring-ring"
              >
                {person ? <Avatar name={person.name} hue={person.hue} size={28} /> : <span className="inline-flex size-7 items-center justify-center rounded-full bg-amber-400/15 font-mono text-xs text-amber-700 dark:text-amber-300">?</span>}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium">{person?.name ?? "Rosto não identificado"}</p>
                  <p className="truncate text-xs font-light text-muted-foreground">{area?.name ?? "—"}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-[11px] tabular-nums text-muted-foreground">{fmt.time(p.at)}</p>
                  <MicroLabel className={cn(alert ? "text-rose-700 dark:text-rose-400" : "text-emerald-700 dark:text-emerald-400/80")}>{alert ? "alerta" : "ok"}</MicroLabel>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 px-3 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">{paused ? "Pausado (mouse sobre o feed)" : "Ao vivo · simulado"}</p>
    </div>
  );
}
