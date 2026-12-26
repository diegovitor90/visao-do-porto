import Link from "next/link";
import type { Metadata } from "next";
import { ChevronLeft } from "lucide-react";
import { requireSession } from "@/lib/auth/server";
import { isReal } from "@/lib/backend/registry";
import { PageHeader, PixelPhrase } from "@/components/ui/typography";
import { WebcamMonitor } from "./webcam-monitor";

export const metadata: Metadata = { title: "Webcam ao vivo" };

export default async function WebcamPage() {
  await requireSession("live:view");
  return (
    <>
      <Link href="/ao-vivo" className="mb-6 inline-flex items-center gap-1 text-[13px] text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> Grade de câmeras
      </Link>
      <PageHeader
        eyebrow="Ao vivo · Detecção de EPI"
        title={<>Webcam <PixelPhrase>ao vivo</PixelPhrase></>}
        lead={["Capacete e colete conferidos em tempo real.", "Fique a cerca de 2 metros, com a cabeça e o tronco inteiros na imagem."]}
      />
      <WebcamMonitor available={isReal("camera")} incidentsLinked={isReal("incident")} />
    </>
  );
}
