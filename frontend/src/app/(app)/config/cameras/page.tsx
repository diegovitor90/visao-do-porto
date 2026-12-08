import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { requireSession } from "@/lib/auth/server";
import { loadBase } from "@/services/loaders";
import { ButtonLink } from "@/components/ui/button";
import { Tray } from "@/components/ui/surface";
import { MetaLabel } from "@/components/ui/typography";
import { maskStreamUrl } from "@/lib/security/mask";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Câmeras e leitores" };

export default async function CamerasConfigPage() {
  await requireSession("cameras:edit");
  const { cameras, lookups } = await loadBase();
  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <MetaLabel>{cameras.length} câmeras · URLs mascaradas</MetaLabel>
        <ButtonLink href="/config/cameras/nova" icon={<Plus className="size-4" />}>Nova câmera</ButtonLink>
      </div>
      <Tray>
        <div className="corner-squircle overflow-hidden rounded-2xl bg-muted shadow-soft">
          <div className="hidden grid-cols-[90px_1.4fr_1fr_1.4fr_110px_80px_90px] gap-3 border-b border-border/80 px-4 py-2.5 md:grid">
            {["Código", "Nome", "Área", "Stream", "Leitor QR", "Limiar", "Status"].map((h) => (
              <span key={h} className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">{h}</span>
            ))}
          </div>
          <ul>
            {cameras.map((c) => (
              <li key={c.id} className="grid grid-cols-1 gap-1 border-t border-border/60 px-4 py-3 first:border-t-0 md:grid-cols-[90px_1.4fr_1fr_1.4fr_110px_80px_90px] md:items-center md:gap-3">
                <span className="font-mono text-[13px]">{c.code}</span>
                <span className="text-[13px]">{c.name}</span>
                <span className="text-[13px] text-muted-foreground">{lookups.areas[c.areaId]?.name}</span>
                <span className="truncate font-mono text-[11px] text-muted-foreground">{maskStreamUrl(c.streamUrl)}</span>
                <span className="font-mono text-[11px] text-muted-foreground">{c.qrReaderId ?? "—"}</span>
                <span className="font-mono text-[13px] tabular-nums">{c.threshold}%</span>
                <span className={cn("font-pixel text-[10px] uppercase", c.status === "online" ? "text-emerald-700 dark:text-emerald-400/90" : "text-muted-foreground")}>{c.status}</span>
              </li>
            ))}
          </ul>
        </div>
      </Tray>
    </>
  );
}
