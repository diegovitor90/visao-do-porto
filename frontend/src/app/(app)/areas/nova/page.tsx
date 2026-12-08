import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { areasService } from "@/services/areas.service";
import { PageHeader, PixelPhrase } from "@/components/ui/typography";
import { AreaForm } from "./area-form";

export const metadata: Metadata = { title: "Nova área" };

export default async function NewAreaPage() {
  await requireSession("areas:edit");
  const areas = await areasService.list();
  return (
    <>
      <PageHeader
        eyebrow="Áreas · cadastro"
        title={
          <>
            Nova <PixelPhrase>área</PixelPhrase>
          </>
        }
        lead={["Desenhe o polígono sobre o mapa.", "Depois vincule câmeras e crie as regras de quem pode entrar."]}
      />
      <AreaForm areas={areas} />
    </>
  );
}
