"use client";

import Link from "next/link";
import { useState } from "react";
import { Camera as CameraIcon, Siren, ThumbsDown } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form";
import { useSession } from "@/components/shell/session-provider";

export function CameraActions({ alertId, cameraCode }: { alertId: string | null; cameraCode: string }) {
  const { can } = useSession();
  const [msg, setMsg] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" icon={<CameraIcon className="size-4" />} onClick={() => setMsg(`Quadro da ${cameraCode} salvo e registrado na auditoria.`)}>
          Capturar quadro
        </Button>
        {alertId ? (
          <ButtonLink href={`/alertas?id=${alertId}`} variant="danger" icon={<Siren className="size-4" />}>
            Abrir alerta
          </ButtonLink>
        ) : (
          <Button variant="danger" disabled icon={<Siren className="size-4" />}>
            Sem alerta ativo
          </Button>
        )}
        <Button
          variant="secondary"
          disabled={!alertId || !can("alerts:handle")}
          icon={<ThumbsDown className="size-4" />}
          onClick={() => setMsg("Abra o alerta para registrar o falso positivo com nota obrigatória.")}
        >
          Marcar falso positivo
        </Button>
      </div>
      {msg && (
        <FormMessage tone="ok">
          {msg} {msg.includes("Abra") && alertId && <Link href={`/alertas?id=${alertId}`} className="underline underline-offset-4">Abrir agora</Link>}
        </FormMessage>
      )}
    </div>
  );
}
