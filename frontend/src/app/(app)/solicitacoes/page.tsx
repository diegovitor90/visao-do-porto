import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { loadBase } from "@/services/loaders";
import { requestsService } from "@/services/requests.service";
import { PageHeader, PixelPhrase } from "@/components/ui/typography";
import { RequestsBoard } from "@/components/domain/requests-board";

export const metadata: Metadata = { title: "Solicitações" };

export default async function RequestsPage() {
  await requireSession("requests:view");
  const [{ lookups }, requests] = await Promise.all([loadBase(), requestsService.list()]);
  const pending = requests.filter((r) => r.status === "pendente").length;
  return (
    <>
      <PageHeader
        eyebrow="Solicitações de acesso"
        title={
          <>
            Pedidos do <PixelPhrase>campo</PixelPhrase>
          </>
        }
        lead={[`${pending} pendente${pending === 1 ? "" : "s"} de decisão.`, "Aprovar gera uma regra temporária; negar exige motivo, que volta para o celular do agente."]}
      />
      <RequestsBoard initial={requests} lookups={lookups} nowMs={Date.now()} />
    </>
  );
}
