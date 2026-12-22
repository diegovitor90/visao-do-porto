import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { loadBase } from "@/services/loaders";
import { MobileHeader } from "@/components/mobile/mobile-header";
import { Eyebrow } from "@/components/ui/typography";
import { Scanner } from "./scanner";

export const metadata: Metadata = { title: "Verificar" };

export default async function VerifyPage() {
  await requireSession("mobile:use");
  const { people, lookups } = await loadBase();
  // Só o mínimo para a busca: nada de CPF no celular.
  const slim = people.map((p) => ({ id: p.id, name: p.name, matricula: p.matricula, qrCode: p.qrCode, hue: p.hue, role: lookups.roles[p.jobRoleId]?.name ?? "" }));
  return (
    <>
      <MobileHeader back={{ href: "/m", label: "Início" }} />
      <div className="px-4 pt-6">
        <Eyebrow className="mb-2">Verificar</Eyebrow>
        <h1 className="mb-5 text-[1.75rem] leading-tight font-[450] tracking-[-0.05em]">Quem é e onde pode ir</h1>
        <Scanner people={slim} />
      </div>
    </>
  );
}
