/**
 * Esqueletos de carregamento. Aparecem no instante do clique (loading.tsx de cada rota)
 * e imitam o formato da tela que vai abrir, para a troca não "pular".
 * Só servidor/estático: nenhum estado, nenhum dado.
 */
import type { CSSProperties } from "react";

type BoneProps = { className?: string; style?: CSSProperties };

export function Bone({ className = "", style }: BoneProps) {
  return <div aria-hidden className={`skeleton rounded-xl ${className}`} style={style} />;
}

function Shell({ children, label = "Carregando" }: { children: React.ReactNode; label?: string }) {
  return (
    <div className="flex flex-col gap-6" role="status" aria-busy="true" aria-label={label}>
      {children}
      <span className="sr-only">{label}…</span>
    </div>
  );
}

function Panel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-[1.5rem] bg-background p-2 shadow-soft ${className}`}>{children}</div>;
}

/* ---------- peças ---------- */

export function HeaderSkeleton({ actions = 1 }: { actions?: number }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-3">
        <Bone className="h-3 w-28" />
        <Bone className="h-9 w-64 sm:w-80" />
        <Bone className="h-4 w-72 sm:w-[28rem]" />
      </div>
      <div className="flex gap-2">
        {Array.from({ length: actions }, (_, i) => (
          <Bone key={i} className="h-10 w-28 rounded-full" />
        ))}
      </div>
    </div>
  );
}

export function KpiRowSkeleton({ n = 4 }: { n?: number }) {
  return (
    <Panel className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="flex flex-col gap-3 rounded-2xl bg-muted/50 p-4">
          <Bone className="h-2.5 w-24" />
          <Bone className="h-8 w-20" />
          <Bone className="h-3 w-32" />
        </div>
      ))}
    </Panel>
  );
}

export function ToolbarSkeleton({ chips = 4 }: { chips?: number }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Bone className="h-10 w-full max-w-sm rounded-full" />
      {Array.from({ length: chips }, (_, i) => (
        <Bone key={i} className="h-8 w-20 rounded-full" />
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 8, cols = 5, avatar = true }: { rows?: number; cols?: number; avatar?: boolean }) {
  return (
    <Panel>
      <div className="flex items-center gap-4 px-4 py-3">
        {Array.from({ length: cols }, (_, i) => (
          <Bone key={i} className="h-2.5 flex-1" style={{ maxWidth: i === 0 ? 160 : 100 }} />
        ))}
      </div>
      <div className="flex flex-col divide-y divide-border">
        {Array.from({ length: rows }, (_, r) => (
          <div key={r} className="flex items-center gap-4 px-4 py-3.5">
            <div className="flex flex-1 items-center gap-3" style={{ maxWidth: 260 }}>
              {avatar && <Bone className="size-9 shrink-0 rounded-full" />}
              <div className="flex flex-1 flex-col gap-1.5">
                <Bone className="h-3.5" style={{ width: `${60 + ((r * 13) % 35)}%` }} />
                <Bone className="h-2.5 w-16" />
              </div>
            </div>
            {Array.from({ length: cols - 1 }, (_, c) => (
              <Bone key={c} className="hidden h-3 flex-1 md:block" style={{ maxWidth: 70 + ((r + c) * 17) % 60 }} />
            ))}
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function MapSkeleton({ className = "h-[420px]" }: { className?: string }) {
  return (
    <Panel>
      <div className="flex items-center justify-between px-3 py-2">
        <Bone className="h-4 w-36" />
        <div className="hidden gap-3 sm:flex">
          {[0, 1, 2, 3].map((i) => (
            <Bone key={i} className="h-2.5 w-14" />
          ))}
        </div>
      </div>
      <div className={`grid grid-cols-4 grid-rows-3 gap-2 rounded-2xl bg-muted/40 p-3 ${className}`}>
        <Bone className="col-span-4 h-10 rounded-lg" />
        {Array.from({ length: 7 }, (_, i) => (
          <Bone key={i} className={`rounded-lg ${i === 3 ? "row-span-2" : ""}`} />
        ))}
      </div>
    </Panel>
  );
}

export function ListSkeleton({ rows = 5, title = true }: { rows?: number; title?: boolean }) {
  return (
    <Panel>
      {title && (
        <div className="flex items-center justify-between px-3 py-2">
          <Bone className="h-4 w-28" />
          <Bone className="h-3 w-14" />
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-3 rounded-2xl bg-muted/40 p-3">
            <Bone className="size-8 shrink-0 rounded-full" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Bone className="h-3.5" style={{ width: `${55 + ((i * 17) % 35)}%` }} />
              <Bone className="h-2.5 w-24" />
            </div>
            <Bone className="h-3 w-10" />
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function CameraGridSkeleton({ n = 9 }: { n?: number }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: n }, (_, i) => (
        <Panel key={i}>
          <Bone className="aspect-video w-full rounded-2xl" />
          <div className="flex items-center justify-between px-2 pb-1 pt-3">
            <div className="flex flex-col gap-1.5">
              <Bone className="h-3.5 w-28" />
              <Bone className="h-2.5 w-16" />
            </div>
            <Bone className="h-6 w-16 rounded-full" />
          </div>
        </Panel>
      ))}
    </div>
  );
}

export function BoardSkeleton({ cols = 3, cards = 3 }: { cols?: number; cards?: number }) {
  return (
    <div className="grid gap-3 lg:grid-cols-3">
      {Array.from({ length: cols }, (_, c) => (
        <Panel key={c} className="flex flex-col gap-2">
          <div className="flex items-center justify-between px-2 py-1.5">
            <Bone className="h-3.5 w-24" />
            <Bone className="h-5 w-8 rounded-full" />
          </div>
          {Array.from({ length: Math.max(1, cards - c) }, (_, i) => (
            <div key={i} className="flex flex-col gap-2.5 rounded-2xl bg-muted/40 p-4">
              <div className="flex items-center justify-between">
                <Bone className="h-2.5 w-16" />
                <Bone className="h-2.5 w-10" />
              </div>
              <Bone className="h-4 w-3/4" />
              <div className="flex items-center gap-2">
                <Bone className="size-6 rounded-full" />
                <Bone className="h-3 w-32" />
              </div>
            </div>
          ))}
        </Panel>
      ))}
    </div>
  );
}

export function FormSkeleton({ fields = 6, steps = 0 }: { fields?: number; steps?: number }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <Panel className="flex flex-col gap-5 p-6">
        {steps > 0 && (
          <div className="flex gap-2">
            {Array.from({ length: steps }, (_, i) => (
              <Bone key={i} className="h-1.5 flex-1 rounded-full" />
            ))}
          </div>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          {Array.from({ length: fields }, (_, i) => (
            <div key={i} className="flex flex-col gap-2">
              <Bone className="h-2.5 w-20" />
              <Bone className="h-11 w-full" />
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Bone className="h-10 w-24 rounded-full" />
          <Bone className="h-10 w-32 rounded-full" />
        </div>
      </Panel>
      <Panel className="hidden h-72 lg:block">
        <Bone className="h-full w-full rounded-2xl" />
      </Panel>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <Panel className="flex flex-wrap items-center gap-5 p-5">
      <Bone className="size-20 rounded-2xl" />
      <div className="flex flex-1 flex-col gap-2.5">
        <Bone className="h-7 w-56" />
        <Bone className="h-3.5 w-72" />
        <div className="flex gap-2">
          <Bone className="h-6 w-20 rounded-full" />
          <Bone className="h-6 w-24 rounded-full" />
        </div>
      </div>
      <Bone className="h-10 w-32 rounded-full" />
    </Panel>
  );
}

/* ---------- telas desktop ---------- */

export function DefaultSkeleton() {
  return (
    <Shell>
      <HeaderSkeleton />
      <KpiRowSkeleton />
      <Bone className="h-80 rounded-[1.5rem]" />
    </Shell>
  );
}

export function DashboardSkeleton() {
  return (
    <Shell label="Carregando painel">
      <HeaderSkeleton actions={2} />
      <KpiRowSkeleton />
      <div className="grid gap-4 xl:grid-cols-[1fr_380px]">
        <MapSkeleton />
        <div className="flex flex-col gap-4">
          <ListSkeleton rows={4} />
          <ListSkeleton rows={3} />
        </div>
      </div>
    </Shell>
  );
}

export function TablePageSkeleton({ kpis = false, cols = 5, avatar = true }: { kpis?: boolean; cols?: number; avatar?: boolean }) {
  return (
    <Shell>
      <HeaderSkeleton actions={2} />
      {kpis && <KpiRowSkeleton />}
      <ToolbarSkeleton />
      <TableSkeleton cols={cols} avatar={avatar} />
    </Shell>
  );
}

export function LiveSkeleton() {
  return (
    <Shell label="Carregando câmeras">
      <HeaderSkeleton />
      <ToolbarSkeleton chips={5} />
      <CameraGridSkeleton />
    </Shell>
  );
}

export function CameraDetailSkeleton() {
  return (
    <Shell label="Carregando câmera">
      <HeaderSkeleton actions={2} />
      <div className="grid gap-4 xl:grid-cols-[1fr_360px]">
        <Panel>
          <Bone className="aspect-video w-full rounded-2xl" />
        </Panel>
        <ListSkeleton rows={6} />
      </div>
    </Shell>
  );
}

export function BoardPageSkeleton() {
  return (
    <Shell>
      <HeaderSkeleton />
      <ToolbarSkeleton />
      <BoardSkeleton />
    </Shell>
  );
}

export function AreasSkeleton() {
  return (
    <Shell label="Carregando áreas">
      <HeaderSkeleton />
      <div className="grid gap-4 xl:grid-cols-[1fr_360px]">
        <MapSkeleton className="h-[480px]" />
        <ListSkeleton rows={7} />
      </div>
    </Shell>
  );
}

export function FormPageSkeleton({ steps = 0, fields = 6 }: { steps?: number; fields?: number }) {
  return (
    <Shell label="Carregando formulário">
      <HeaderSkeleton actions={0} />
      <FormSkeleton steps={steps} fields={fields} />
    </Shell>
  );
}

export function PersonDetailSkeleton() {
  return (
    <Shell label="Carregando pessoa">
      <Bone className="h-3 w-40" />
      <ProfileSkeleton />
      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <TableSkeleton rows={6} cols={4} avatar={false} />
        <ListSkeleton rows={4} />
      </div>
    </Shell>
  );
}

export function SettingsSkeleton() {
  return (
    <Shell label="Carregando configurações">
      <HeaderSkeleton actions={0} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Panel key={i} className="flex flex-col gap-3 p-5">
            <Bone className="size-10 rounded-xl" />
            <Bone className="h-4 w-32" />
            <Bone className="h-3 w-full" />
            <Bone className="h-3 w-2/3" />
          </Panel>
        ))}
      </div>
    </Shell>
  );
}

/* ---------- telas mobile ---------- */

function MobileShell({ children, label = "Carregando" }: { children: React.ReactNode; label?: string }) {
  return (
    <div className="flex flex-col gap-4 px-4 pb-6 pt-4" role="status" aria-busy="true" aria-label={label}>
      <div className="flex items-center justify-between py-2">
        <div className="flex items-center gap-3">
          <Bone className="size-10 rounded-full" />
          <div className="flex flex-col gap-1.5">
            <Bone className="h-2.5 w-16" />
            <Bone className="h-4 w-28" />
          </div>
        </div>
        <Bone className="size-10 rounded-full" />
      </div>
      {children}
      <span className="sr-only">{label}…</span>
    </div>
  );
}

export function MobileHomeSkeleton() {
  return (
    <MobileShell>
      <Bone className="h-28 rounded-[1.5rem]" />
      <div className="grid grid-cols-2 gap-2">
        {[0, 1, 2, 3].map((i) => (
          <Bone key={i} className="h-24 rounded-2xl" />
        ))}
      </div>
      <ListSkeleton rows={3} />
    </MobileShell>
  );
}

export function MobileListSkeleton() {
  return (
    <MobileShell>
      <div className="flex gap-2">
        {[0, 1, 2].map((i) => (
          <Bone key={i} className="h-8 w-20 rounded-full" />
        ))}
      </div>
      <ListSkeleton rows={6} title={false} />
    </MobileShell>
  );
}

export function MobileDetailSkeleton() {
  return (
    <MobileShell>
      <Bone className="h-36 rounded-[1.5rem]" />
      <Bone className="h-20 rounded-2xl" />
      <Bone className="h-20 rounded-2xl" />
      <Bone className="h-12 rounded-full" />
    </MobileShell>
  );
}

export function MobileScannerSkeleton() {
  return (
    <MobileShell label="Abrindo leitor">
      <Bone className="aspect-square w-full rounded-[2rem]" />
      <Bone className="mx-auto h-3 w-48" />
      <Bone className="h-12 rounded-full" />
    </MobileShell>
  );
}

export function MobileFormSkeleton() {
  return (
    <MobileShell label="Carregando formulário">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex flex-col gap-2">
          <Bone className="h-2.5 w-20" />
          <Bone className="h-12 w-full" />
        </div>
      ))}
      <Bone className="h-24 rounded-2xl" />
      <Bone className="h-12 rounded-full" />
    </MobileShell>
  );
}

export function ChartsPageSkeleton() {
  return (
    <Shell label="Carregando análise">
      <HeaderSkeleton actions={0} />
      <KpiRowSkeleton n={3} />
      <Bone className="h-72 rounded-[1.5rem]" />
      <Bone className="h-72 rounded-[1.5rem]" />
    </Shell>
  );
}
