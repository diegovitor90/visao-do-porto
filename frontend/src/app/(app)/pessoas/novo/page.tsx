import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { jobRolesService } from "@/services/people.service";
import { PageHeader, PixelPhrase } from "@/components/ui/typography";
import { PersonWizard } from "./person-wizard";

export const metadata: Metadata = { title: "Cadastrar pessoa" };

export default async function NewPersonPage() {
  await requireSession("people:edit");
  const roles = await jobRolesService.list();
  return (
    <>
      <PageHeader
        eyebrow="Pessoas · cadastro"
        title={
          <>
            Nova <PixelPhrase>pessoa</PixelPhrase>
          </>
        }
        lead={["Dados, biometria, colete e cargo em 5 passos.", "Cada passo é validado antes de avançar."]}
      />
      <PersonWizard roles={roles} />
    </>
  );
}
