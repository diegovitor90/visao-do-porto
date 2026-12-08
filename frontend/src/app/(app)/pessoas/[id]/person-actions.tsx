"use client";

import { useState } from "react";
import { Ban, Eye, EyeOff, ShieldCheck } from "lucide-react";
import type { Person } from "@/types/domain";
import { peopleService } from "@/services/people.service";
import { useSession } from "@/components/shell/session-provider";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form";

/** Recebe o CPF já mascarado do servidor; o completo só vem pela ação auditada. */
export function CpfField({ personId, masked }: { personId: string; masked: string }) {
  const { can, actor } = useSession();
  const [full, setFull] = useState<string | null>(null);

  async function reveal() {
    if (full) return setFull(null);
    setFull(await peopleService.revealCpf(personId, actor));
    // Revela por 20s e volta a mascarar.
    setTimeout(() => setFull(null), 20_000);
  }

  return (
    <span className="inline-flex items-center gap-2">
      <span className="font-mono text-[13px]">{full ?? masked}</span>
      {can("people:sensitive") && (
        <button
          type="button"
          onClick={reveal}
          className="inline-flex size-6 items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          {full ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
          <span className="sr-only">{full ? "Ocultar CPF" : "Revelar CPF (registrado na auditoria)"}</span>
        </button>
      )}
    </span>
  );
}

export function BlockToggle({ person }: { person: Pick<Person, "id" | "name" | "status"> }) {
  const { can, actor } = useSession();
  const [status, setStatus] = useState(person.status);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  if (!can("people:edit")) return null;
  const blocking = status === "ativo";

  async function apply() {
    setBusy(true);
    const next = blocking ? "bloqueado" : "ativo";
    await peopleService.setStatus(person.id, next, actor);
    setStatus(next);
    setBusy(false);
    setConfirm(false);
    setMsg(next === "bloqueado" ? `${person.name} bloqueado. Câmeras passam a alertar em qualquer área.` : `${person.name} reativado.`);
  }

  return (
    <div className="flex flex-col gap-2">
      {!confirm ? (
        <Button
          variant={blocking ? "danger" : "secondary"}
          icon={blocking ? <Ban className="size-4" /> : <ShieldCheck className="size-4" />}
          onClick={() => setConfirm(true)}
        >
          {blocking ? "Bloquear acesso" : "Reativar acesso"}
        </Button>
      ) : (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-background p-2 shadow-soft-sm">
          <span className="px-2 text-[13px]">{blocking ? "Confirmar bloqueio imediato?" : "Confirmar reativação?"}</span>
          <Button size="sm" variant={blocking ? "danger" : "primary"} disabled={busy} onClick={apply}>
            Confirmar
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setConfirm(false)}>
            Cancelar
          </Button>
        </div>
      )}
      {msg && <FormMessage tone="ok">{msg}</FormMessage>}
    </div>
  );
}
