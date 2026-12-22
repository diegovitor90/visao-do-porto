import type { Metadata } from "next";
import { UserPlus } from "lucide-react";
import { requireSession } from "@/lib/auth/server";
import { can } from "@/lib/auth/permissions";
import { jobRolesService, peopleService } from "@/services/people.service";
import { PageHeader, PixelPhrase } from "@/components/ui/typography";
import { ButtonLink } from "@/components/ui/button";
import { PeopleTable } from "@/components/domain/people-table";
import { maskCpf } from "@/lib/security/mask";

export const metadata: Metadata = { title: "Pessoas" };

export default async function PeoplePage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const session = await requireSession("people:view");
  const { q } = await searchParams;
  const [people, roles] = await Promise.all([peopleService.list(), jobRolesService.list()]);

  return (
    <>
      <PageHeader
        eyebrow="Pessoas"
        title={
          <>
            Quem pode <PixelPhrase>circular</PixelPhrase>
          </>
        }
        lead={[`${people.length} cadastros com biometria e colete.`, "CPF aparece mascarado; a revelação exige permissão e fica registrada."]}
        actions={
          can(session.role, "people:edit") && (
            <ButtonLink href="/pessoas/novo" arrow="right" icon={<UserPlus className="size-4" />}>
              Cadastrar pessoa
            </ButtonLink>
          )
        }
      />
      <PeopleTable people={people.map((p) => ({ ...p, cpf: maskCpf(p.cpf) }))} roles={roles} nowMs={Date.now()} initialQuery={typeof q === "string" ? q : ""} />
    </>
  );
}
