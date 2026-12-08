import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { isReal } from "@/lib/backend/registry";
import { PageHeader, PixelPhrase } from "@/components/ui/typography";
import { AnalysisTool } from "./analysis-tool";

export const metadata: Metadata = { title: "Análise de imagem" };

export default async function AnalysisPage() {
  await requireSession("vision:analyze");
  return (
    <>
      <PageHeader
        eyebrow="Visão computacional · Vision API"
        title={<>Análise de <PixelPhrase>imagem</PixelPhrase></>}
        lead={["Teste o detector com uma foto.", "A imagem vai para a Vision API, que devolve as caixas de detecção. Nada fica salvo."]}
      />
      <AnalysisTool available={isReal("vision")} />
    </>
  );
}
