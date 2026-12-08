"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { requestsService } from "@/services/requests.service";
import { useSession } from "@/components/shell/session-provider";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, FormMessage, Input, Select, Textarea } from "@/components/ui/form";
import { fieldErrors, mobileRequestSchema, type FieldErrors } from "@/lib/validation";

interface Opt {
  id: string;
  name: string;
}

function todayAt(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toISOString();
}

export function RequestForm({ people, areas, initialPerson, initialArea }: { people: Opt[]; areas: Opt[]; initialPerson: string; initialArea: string }) {
  const { actor } = useSession();
  const [f, setF] = useState({ personId: initialPerson, areaId: initialArea, start: "", end: "", reason: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit() {
    const parsed = mobileRequestSchema.safeParse(f);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setBusy(true);
    await requestsService.create(
      { personId: parsed.data.personId, areaId: parsed.data.areaId, from: todayAt(parsed.data.start), to: todayAt(parsed.data.end), reason: parsed.data.reason },
      actor,
    );
    setBusy(false);
    setSent(true);
  }

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-[1.75rem] bg-muted p-8 text-center shadow-soft">
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-emerald-400/15"><Check className="size-6 text-emerald-700 dark:text-emerald-300" /></span>
        <p className="text-lg font-medium">Pedido enviado ao gestor</p>
        <p className="text-sm text-foreground/60">Você recebe a resposta por notificação. Enquanto isso, a pessoa continua sem acesso.</p>
        <ButtonLink href="/m/solicitacoes" className="mt-2">Ver meus pedidos</ButtonLink>
        <Link href="/m" className="text-sm text-muted-foreground">Voltar ao início</Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Field label="Pessoa" htmlFor="rp" error={errors.personId}>
        <Select id="rp" value={f.personId} onChange={(e) => setF({ ...f, personId: e.target.value })} className="h-12 text-base">
          <option value="">Escolha</option>
          {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Select>
      </Field>
      <Field label="Área" htmlFor="ra" error={errors.areaId}>
        <Select id="ra" value={f.areaId} onChange={(e) => setF({ ...f, areaId: e.target.value })} className="h-12 text-base">
          <option value="">Escolha</option>
          {areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </Select>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Hoje, das" htmlFor="rs" error={errors.start}>
          <Input id="rs" type="time" value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} className="h-12 text-base" invalid={!!errors.start} />
        </Field>
        <Field label="até" htmlFor="re" error={errors.end}>
          <Input id="re" type="time" value={f.end} onChange={(e) => setF({ ...f, end: e.target.value })} className="h-12 text-base" invalid={!!errors.end} />
        </Field>
      </div>
      <Field label="Motivo" htmlFor="rr" error={errors.reason} hint="O gestor vê este texto">
        <Textarea id="rr" value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} maxLength={300} className="text-base" invalid={!!errors.reason} />
      </Field>
      {Object.keys(errors).length > 0 && <FormMessage tone="error">Revise os campos destacados.</FormMessage>}
      <Button size="lg" arrow="right" disabled={busy} onClick={submit} className="w-full">
        {busy ? "Enviando" : "Enviar ao gestor"}
      </Button>
    </div>
  );
}
