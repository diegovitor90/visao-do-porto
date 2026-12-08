import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { can } from "@/lib/auth/permissions";
import { loadBase } from "@/services/loaders";
import { auditService } from "@/services/audit.service";
import { PageHeader, PixelPhrase } from "@/components/ui/typography";
import { AuditView } from "@/components/domain/audit-view";

export const metadata: Metadata = { title: "Auditoria" };

export default async function AuditPage() {
  const s = await requireSession("audit:view");
  const [{ lookups }, events] = await Promise.all([loadBase(), auditService.list({ id: s.sub, role: s.role })]);
  return (
    <>
      <PageHeader
        eyebrow="Auditoria"
        title={
          <>
            Trilha de <PixelPhrase>eventos</PixelPhrase>
          </>
        }
        lead={["Passagens, alertas, regras e cadastros em uma linha do tempo.", "Quem agiu, quando e com qual nota."]}
      />
      <AuditView events={events} lookups={lookups} nowMs={Date.now()} ownOnly={!can(s.role, "audit:view_all")} />
    </>
  );
}
