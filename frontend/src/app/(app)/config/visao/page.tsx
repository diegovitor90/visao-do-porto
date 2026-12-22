import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { visionService } from "@/services/epi/vision.service";
import { PageHeader, PixelPhrase } from "@/components/ui/typography";
import { VisionAdmin } from "@/components/epi/vision-admin";

export const metadata: Metadata = { title: "Visão computacional" };

export default async function VisionPage() {
  await requireSession("vision:config");
  const cfg = await visionService.get();
  return (
    <>
      <PageHeader
        eyebrow="Superadmin · EPI Vision"
        title={<>Ajuste da <PixelPhrase>visão</PixelPhrase></>}
        lead={["Limiares, classes e treino do modelo.", "O treino e a inferência rodam no backend (Python/YOLO). Esta tela só configura e acompanha."]}
      />
      <VisionAdmin initial={cfg} />
    </>
  );
}
