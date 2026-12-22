import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { loadBase } from "@/services/loaders";
import { MobileHeader } from "@/components/mobile/mobile-header";
import { Eyebrow } from "@/components/ui/typography";
import { RequestForm } from "./request-form";

export const metadata: Metadata = { title: "Solicitar acesso" };

export default async function RequestPage({ searchParams }: { searchParams: Promise<{ pessoa?: string; area?: string }> }) {
  await requireSession("requests:create");
  const sp = await searchParams;
  const { people, areas } = await loadBase();
  const person = typeof sp.pessoa === "string" && people.some((p) => p.id === sp.pessoa) ? sp.pessoa : "";
  const area = typeof sp.area === "string" && areas.some((a) => a.id === sp.area) ? sp.area : "";
  return (
    <>
      <MobileHeader back={{ href: person ? `/m/pessoa/${person}` : "/m", label: "Voltar" }} />
      <div className="px-4 pt-6">
        <Eyebrow className="mb-2">Solicitar acesso</Eyebrow>
        <h1 className="mb-5 text-[1.75rem] leading-tight font-[450] tracking-[-0.05em]">Pedido para o gestor</h1>
        <RequestForm
          people={people.map((p) => ({ id: p.id, name: p.name }))}
          areas={areas.map((a) => ({ id: a.id, name: a.name }))}
          initialPerson={person}
          initialArea={area}
        />
      </div>
    </>
  );
}
