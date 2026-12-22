"use client";

import { useState, type MouseEvent } from "react";
import { Check, Undo2 } from "lucide-react";
import type { Area, AreaLevel } from "@/types/domain";
import { areasService } from "@/services/areas.service";
import { useSession } from "@/components/shell/session-provider";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, FormMessage, Input, Select } from "@/components/ui/form";
import { Card, Frame, Tray } from "@/components/ui/surface";
import { MetaLabel } from "@/components/ui/typography";
import { areaSchema, fieldErrors, type FieldErrors } from "@/lib/validation";

export function AreaForm({ areas }: { areas: Area[] }) {
  const { actor } = useSession();
  const [points, setPoints] = useState<[number, number][]>([]);
  const [form, setForm] = useState({ name: "", code: "", level: "controlado" as AreaLevel, capacity: "20" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saved, setSaved] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function addPoint(e: MouseEvent<SVGSVGElement>) {
    const svg = e.currentTarget;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const m = svg.getScreenCTM();
    if (!m) return;
    const p = pt.matrixTransform(m.inverse());
    const snap = (v: number) => Math.round(v / 10) * 10;
    if (points.length < 12) setPoints((ps) => [...ps, [snap(p.x), snap(p.y)]]);
  }

  async function submit() {
    const parsed = areaSchema.safeParse({ ...form, points });
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setBusy(true);
    const { points: polygon, ...rest } = parsed.data;
    const created = await areasService.create({ ...rest, polygon, parentId: null, responsibleIds: [actor.id] }, actor);
    setBusy(false);
    setSaved(created.name);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
      <section>
        <div className="mb-3 flex items-center justify-between px-1">
          <MetaLabel>Clique no mapa para marcar os vértices · {points.length} pontos</MetaLabel>
          <div className="flex gap-1">
            <Button size="sm" variant="ghost" disabled={!points.length} onClick={() => setPoints((p) => p.slice(0, -1))} icon={<Undo2 className="size-3.5" />}>
              Desfazer
            </Button>
            <Button size="sm" variant="ghost" disabled={!points.length} onClick={() => setPoints([])}>
              Limpar
            </Button>
          </div>
        </div>
        <Frame className="p-3">
          <svg viewBox="0 0 1000 560" className="h-auto w-full cursor-crosshair" onClick={addPoint} role="img" aria-label="Área de desenho do polígono">
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M20 0H0V20" fill="none" stroke="rgb(var(--fg-rgb) / 0.05)" />
              </pattern>
            </defs>
            <rect width="1000" height="560" fill="url(#grid)" />
            <rect width="1000" height="100" fill="rgb(56 189 248 / 0.05)" />
            {areas.map((a) => (
              <g key={a.id} opacity={0.5}>
                <polygon points={a.polygon.map((p) => p.join(",")).join(" ")} fill="rgb(var(--fg-rgb) / 0.03)" stroke="rgb(var(--fg-rgb) / 0.15)" />
                <text x={a.polygon[0][0] + 8} y={a.polygon[0][1] + 18} className="fill-muted-foreground font-mono text-[11px]">{a.code}</text>
              </g>
            ))}
            {points.length > 1 && (
              <polygon points={points.map((p) => p.join(",")).join(" ")} fill="rgb(52 211 153 / 0.12)" stroke="rgb(52 211 153)" strokeWidth="2" strokeDasharray={points.length < 3 ? "6 4" : undefined} />
            )}
            {points.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="6" className="fill-emerald-500 dark:fill-emerald-300" />
            ))}
          </svg>
        </Frame>
        {errors.points && <div className="mt-3"><FormMessage tone="error">{errors.points}</FormMessage></div>}
      </section>

      <Tray className="self-start">
        <Card className="p-5">
          {saved ? (
            <div>
              <span className="inline-flex size-9 items-center justify-center rounded-full bg-emerald-400/15"><Check className="size-4 text-emerald-700 dark:text-emerald-300" /></span>
              <p className="mt-3 text-lg font-[450] tracking-[-0.04em]">Área “{saved}” criada</p>
              <p className="mt-1 text-sm text-foreground/55">Vincule câmeras em Configurações e defina regras de acesso.</p>
              <div className="mt-5 flex gap-2">
                <ButtonLink href="/areas" arrow="right">Ver mapa</ButtonLink>
                <ButtonLink href="/config/cameras/nova" variant="secondary">Vincular câmera</ButtonLink>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <Field label="Nome" htmlFor="an" error={errors.name}>
                <Input id="an" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={60} invalid={!!errors.name} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Código" htmlFor="ac" error={errors.code}>
                  <Input id="ac" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} maxLength={8} className="font-mono uppercase" invalid={!!errors.code} />
                </Field>
                <Field label="Capacidade" htmlFor="acap" error={errors.capacity}>
                  <Input id="acap" type="number" min={1} max={5000} value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} invalid={!!errors.capacity} />
                </Field>
              </div>
              <Field label="Nível" htmlFor="al" hint="Restrito: só com regra explícita">
                <Select id="al" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value as AreaLevel })}>
                  <option value="livre">Livre</option>
                  <option value="controlado">Controlado</option>
                  <option value="restrito">Restrito</option>
                </Select>
              </Field>
              <Button arrow="right" onClick={submit} disabled={busy} className="mt-2">
                {busy ? "Salvando" : "Salvar área"}
              </Button>
            </div>
          )}
        </Card>
      </Tray>
    </div>
  );
}
