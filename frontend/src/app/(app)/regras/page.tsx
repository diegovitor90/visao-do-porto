import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { loadBase } from "@/services/loaders";
import { rulesService } from "@/services/rules.service";
import { PageHeader, PixelPhrase } from "@/components/ui/typography";
import { RulesView } from "@/components/domain/rules-view";

export const metadata: Metadata = { title: "Regras de acesso" };

export default async function RulesPage() {
  await requireSession("rules:view");
  const [{ roles, areas, people, lookups }, rules] = await Promise.all([loadBase(), rulesService.list()]);
  return (
    <>
      <PageHeader
        eyebrow="Regras de acesso"
        title={
          <>
            Quem, onde e <PixelPhrase>quando</PixelPhrase>
          </>
        }
        lead={["Cargo define o padrão; pessoa ou pedido aprovado ajusta.", "Conflitos aparecem antes de publicar. Cada publicação vira uma versão."]}
      />
      <RulesView initial={rules} roles={roles} areas={areas} people={people} lookups={lookups} />
    </>
  );
}
