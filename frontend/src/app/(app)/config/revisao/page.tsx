import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { loadBase } from "@/services/loaders";
import { privacyService, reviewService, visionService } from "@/services/epi/vision.service";
import { PageHeader, PixelPhrase } from "@/components/ui/typography";
import { ReviewQueue } from "@/components/epi/review-queue";

export const metadata: Metadata = { title: "Revisão humana" };

export default async function ReviewPage() {
  await requireSession("review:handle");
  const [{ lookups }, items, vision, privacy] = await Promise.all([loadBase(), reviewService.list(), visionService.get(), privacyService.get()]);
  return (
    <>
      <PageHeader
        eyebrow="Superadmin · Visão computacional"
        title={<>Revisão <PixelPhrase>humana</PixelPhrase></>}
        lead={["Quando a confiança é baixa, uma pessoa decide.", "Cada decisão corrige o caso e vira exemplo para o próximo treino do modelo."]}
      />
      <ReviewQueue
        initial={items}
        lookups={lookups}
        nowMs={Date.now()}
        blurFaces={privacy.blurFacesInEvidence}
        thresholds={{ auto: vision.thresholds.identityAuto, review: vision.thresholds.identityReview }}
      />
    </>
  );
}
