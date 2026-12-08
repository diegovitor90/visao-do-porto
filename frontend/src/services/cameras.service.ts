import type { Camera } from "@/types/domain";
import { camerasMock } from "@/data/cameras.mock";
import { assertCan, type Actor } from "@/lib/auth/guard";
import { mock, mockId } from "./_client";
import { call, isReal } from "./backend";
import { toAreaId, toSector } from "./epi/mappers";

/** Câmeras. Com EPI_TRACKER_URL ligado, o cadastro é o do epi_tracker (/cameras, por setor). */
interface CameraOut {
  camera_id: string;
  name: string;
  sector: string | null;
  kind: "ENTRADA" | "INTERNA" | string;
  pos: { x: number; y: number };
  active: boolean;
}

const toCamera = (c: CameraOut): Camera => ({
  id: c.camera_id,
  code: c.camera_id,
  name: c.name,
  areaId: toAreaId(c.sector),
  direction: c.kind === "ENTRADA" ? "entrada" : "saida",
  status: c.active ? "online" : "offline",
  fps: 0,
  streamUrl: "",
  qrReaderId: null,
  threshold: 90,
});

export const camerasService = {
  async list(): Promise<Camera[]> {
    if (!isReal("tracker")) return mock(camerasMock);
    return (await call<CameraOut[]>("tracker", "/cameras")).map(toCamera);
  },
  async create(input: Omit<Camera, "id" | "code" | "status" | "fps">, actor: Actor): Promise<Camera> {
    assertCan(actor, "cameras:edit");
    if (!isReal("tracker")) return mock({ ...input, id: mockId("c"), code: "Câm nova", status: "online", fps: 25 });
    const out = await call<CameraOut>("tracker", "/cameras", {
      method: "POST",
      body: JSON.stringify({
        camera_id: `CAM-${Date.now().toString(36).toUpperCase()}`,
        name: input.name,
        sector: toSector(input.areaId),
        kind: input.direction === "entrada" ? "ENTRADA" : "INTERNA",
        pos: { x: 50, y: 50 },
        active: true,
      }),
    });
    return toCamera(out);
  },
  /** Saúde das câmeras vem do epi_fusion; sem ele, resposta de teste. */
  async testConnection(actor: Actor): Promise<{ ok: boolean; fps: number }> {
    assertCan(actor, "cameras:edit");
    if (!isReal("fusion")) return mock({ ok: true, fps: 24 });
    const r = await call<{ cameras?: unknown[] }>("fusion", "/fusion/cameras/health");
    return { ok: Array.isArray(r.cameras) ? r.cameras.length > 0 : true, fps: 0 };
  },
};
