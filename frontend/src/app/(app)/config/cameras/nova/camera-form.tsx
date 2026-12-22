"use client";

import { useState } from "react";
import { Check, PlugZap } from "lucide-react";
import type { Area } from "@/types/domain";
import { camerasService } from "@/services/cameras.service";
import { useSession } from "@/components/shell/session-provider";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, FormMessage, Input, Select } from "@/components/ui/form";
import { Card, Tray } from "@/components/ui/surface";
import { MetaLabel } from "@/components/ui/typography";
import { CameraFeed } from "@/components/domain/camera-feed";
import { maskStreamUrl } from "@/lib/security/mask";
import { cameraSchema, fieldErrors, type FieldErrors } from "@/lib/validation";

export function CameraForm({ areas }: { areas: Area[] }) {
  const { actor } = useSession();
  const [f, setF] = useState({ name: "", areaId: "", direction: "entrada" as "entrada" | "saida", streamUrl: "", qrReaderId: "", threshold: "90" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [test, setTest] = useState<"idle" | "testing" | "ok">("idle");
  const [saved, setSaved] = useState(false);

  async function runTest() {
    const r = cameraSchema.shape.streamUrl.safeParse(f.streamUrl);
    if (!r.success) return setErrors({ streamUrl: r.error.issues[0].message });
    setErrors({});
    setTest("testing");
    await camerasService.testConnection(actor);
    setTest("ok");
  }

  async function save() {
    const parsed = cameraSchema.safeParse(f);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    if (test !== "ok") return setErrors({ _: "Teste a conexão antes de salvar." });
    setErrors({});
    await camerasService.create({ ...parsed.data, qrReaderId: parsed.data.qrReaderId || null }, actor);
    setSaved(true);
  }

  if (saved) {
    return (
      <Tray className="max-w-xl">
        <Card className="p-6">
          <span className="inline-flex size-9 items-center justify-center rounded-full bg-emerald-400/15"><Check className="size-4 text-emerald-700 dark:text-emerald-300" /></span>
          <p className="mt-3 text-lg font-[450] tracking-[-0.04em]">Câmera “{f.name}” cadastrada</p>
          <p className="mt-1 text-sm text-foreground/55">O endereço fica guardado só no backend; a interface mostra {maskStreamUrl(f.streamUrl)}.</p>
          <ButtonLink href="/config/cameras" arrow="right" className="mt-5">Ver câmeras</ButtonLink>
        </Card>
      </Tray>
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
      <Tray>
        <Card className="grid gap-4 p-5 md:grid-cols-2">
          <Field label="Nome da câmera" htmlFor="cn" error={errors.name} className="md:col-span-2">
            <Input id="cn" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} maxLength={60} invalid={!!errors.name} placeholder="Berço 104 · acesso" />
          </Field>
          <Field label="Área vinculada" htmlFor="ca" error={errors.areaId}>
            <Select id="ca" value={f.areaId} onChange={(e) => setF({ ...f, areaId: e.target.value })} invalid={!!errors.areaId}>
              <option value="">Escolha</option>
              {areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </Select>
          </Field>
          <Field label="Sentido" htmlFor="cd">
            <Select id="cd" value={f.direction} onChange={(e) => setF({ ...f, direction: e.target.value as "entrada" | "saida" })}>
              <option value="entrada">Entrada</option>
              <option value="saida">Saída</option>
            </Select>
          </Field>
          <Field label="Endereço do stream" htmlFor="cs" error={errors.streamUrl} hint="Credenciais ficam no cofre do backend, nunca na URL" className="md:col-span-2">
            <Input id="cs" value={f.streamUrl} onChange={(e) => { setF({ ...f, streamUrl: e.target.value }); setTest("idle"); }} autoComplete="off" spellCheck={false} className="font-mono" placeholder="rtsp://10.20.2.40:554/stream1" invalid={!!errors.streamUrl} />
          </Field>
          <Field label="Leitor QR associado" htmlFor="cq" error={errors.qrReaderId}>
            <Input id="cq" value={f.qrReaderId} onChange={(e) => setF({ ...f, qrReaderId: e.target.value })} maxLength={40} className="font-mono" placeholder="qr-b104-01" />
          </Field>
          <Field label={`Limiar de similaridade: ${f.threshold}%`} htmlFor="ct" error={errors.threshold} hint="Mais alto = menos falso positivo, mais alerta de rosto">
            <input id="ct" type="range" min={70} max={99} value={f.threshold} onChange={(e) => setF({ ...f, threshold: e.target.value })} className="mt-2 accent-[var(--foreground)]" />
          </Field>
          <div className="flex flex-wrap items-center gap-2 border-t border-border/80 pt-4 md:col-span-2">
            <Button variant="secondary" icon={<PlugZap className="size-4" />} onClick={runTest} disabled={test === "testing"}>
              {test === "testing" ? "Testando" : "Testar conexão"}
            </Button>
            <Button arrow="right" onClick={save}>Salvar câmera</Button>
            {errors._ && <FormMessage tone="error">{errors._}</FormMessage>}
          </div>
        </Card>
      </Tray>
      <div className="flex flex-col gap-3">
        <MetaLabel>Prévia</MetaLabel>
        <CameraFeed camera={{ id: "c99", code: "Câm nova", name: f.name || "Nova câmera", status: test === "ok" ? "online" : "offline", fps: 24 }} areaName={areas.find((a) => a.id === f.areaId)?.name} />
        {test === "ok" && <FormMessage tone="ok">Conexão ok · 24 fps · {maskStreamUrl(f.streamUrl)}</FormMessage>}
      </div>
    </div>
  );
}
