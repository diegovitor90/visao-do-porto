import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { privacyService } from "@/services/epi/vision.service";
import { PageHeader, PixelPhrase } from "@/components/ui/typography";
import { PrivacyAdmin } from "@/components/epi/privacy-admin";

export const metadata: Metadata = { title: "Privacidade" };

export default async function PrivacyPage() {
  await requireSession("privacy:config");
  const cfg = await privacyService.get();
  return (
    <>
      <PageHeader
        eyebrow="Superadmin · LGPD"
        title={<>Modo <PixelPhrase>anônimo</PixelPhrase></>}
        lead={["Monitorar o ambiente, não vigiar pessoas.", "A identificação entra só em incidente grave e persistente, e os rostos ficam borrados nas evidências."]}
      />
      <PrivacyAdmin initial={cfg} />
    </>
  );
}
