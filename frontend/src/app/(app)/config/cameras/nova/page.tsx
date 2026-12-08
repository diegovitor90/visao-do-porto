import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { areasService } from "@/services/areas.service";
import { CameraForm } from "./camera-form";

export const metadata: Metadata = { title: "Nova câmera" };

export default async function NewCameraPage() {
  await requireSession("cameras:edit");
  return <CameraForm areas={await areasService.list()} />;
}
