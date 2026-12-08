"use client";

import Link from "next/link";
import { useState } from "react";
import { Camera, Check, QrCode } from "lucide-react";
import type { JobRole, PersonType } from "@/types/domain";
import { peopleService } from "@/services/people.service";
import { useSession } from "@/components/shell/session-provider";
import { Button, ButtonLink } from "@/components/ui/button";
import { Checkbox, Field, FormMessage, Input, Select } from "@/components/ui/form";
import { Card, Tray } from "@/components/ui/surface";
import { MetaLabel, MicroLabel } from "@/components/ui/typography";
import { PERSON_TYPE_LABEL } from "@/lib/labels";
import { maskCpf } from "@/lib/security/mask";
import { fieldErrors, personDataSchema, personQrSchema, personRoleSchema, type FieldErrors } from "@/lib/validation";
import { cn, daysLabel } from "@/lib/utils";

const STEPS = ["Dados", "Biometria", "Colete QR", "Cargo e grupo", "Revisão"] as const;
const SHOTS = ["Frente", "Perfil esquerdo", "Perfil direito"];

function formatCpf(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  return d.replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

export function PersonWizard({ roles }: { roles: JobRole[] }) {
  const { actor } = useSession();
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [data, setData] = useState({
    name: "",
    cpf: "",
    matricula: "",
    company: "",
    type: "funcionario" as PersonType,
    validUntil: "",
    qrCode: "",
    jobRoleId: "",
  });
  const [shots, setShots] = useState<boolean[]>([false, false, false]);
  const [consent, setConsent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  const set = (k: keyof typeof data) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setData((d) => ({ ...d, [k]: k === "cpf" ? formatCpf(e.target.value) : e.target.value }));
  const role = roles.find((r) => r.id === data.jobRoleId);

  function validate(i: number): boolean {
    let res: { success: boolean; error?: import("zod").ZodError } = { success: true };
    if (i === 0) res = personDataSchema.safeParse(data);
    if (i === 1) {
      const e: FieldErrors = {};
      if (shots.some((s) => !s)) e.shots = "Capture as 3 fotos";
      if (!consent) e.consent = "O termo LGPD precisa ser aceito";
      setErrors(e);
      return Object.keys(e).length === 0;
    }
    if (i === 2) res = personQrSchema.safeParse(data);
    if (i === 3) res = personRoleSchema.safeParse(data);
    if (!res.success && res.error) {
      setErrors(fieldErrors(res.error));
      return false;
    }
    setErrors({});
    return true;
  }

  async function save() {
    for (let i = 0; i < 4; i++) if (!validate(i)) return setStep(i);
    setSaving(true);
    const parsed = personDataSchema.parse(data);
    const created = await peopleService.create(
      { ...parsed, validUntil: new Date(parsed.validUntil).toISOString(), qrCode: data.qrCode.toUpperCase(), jobRoleId: data.jobRoleId },
      actor,
    );
    setSaving(false);
    setDone(created.name);
  }

  if (done) {
    return (
      <Tray className="max-w-xl">
        <Card className="p-6">
          <span className="inline-flex size-10 items-center justify-center rounded-full bg-emerald-400/15"><Check className="size-4 text-emerald-700 dark:text-emerald-300" /></span>
          <h2 className="mt-4 text-xl font-[450] tracking-[-0.04em]">{done} cadastrado</h2>
          <p className="mt-1 text-sm text-foreground/55">No mock o registro não persiste após recarregar. Na API real, a pessoa já aparece nas câmeras.</p>
          <div className="mt-6 flex gap-2">
            <ButtonLink href="/pessoas" arrow="right">Ver pessoas</ButtonLink>
            <Button variant="secondary" onClick={() => location.reload()}>Novo cadastro</Button>
          </div>
        </Card>
      </Tray>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <ol className="inline-flex w-fit flex-wrap items-center gap-0.5 rounded-full bg-muted p-1">
        {STEPS.map((s, i) => (
          <li key={s}>
            <button
              type="button"
              onClick={() => (i < step || validate(step)) && setStep(i)}
              aria-current={i === step ? "step" : undefined}
              className={cn(
                "inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[0.8125rem] font-medium transition-[color,background-color] duration-150",
                i === step ? "bg-foreground/15 text-foreground shadow-soft-sm" : i < step ? "text-foreground/80" : "text-muted-foreground",
              )}
            >
              <span className="font-pixel text-[10px]">{i < step ? "✓" : i + 1}</span> {s}
            </button>
          </li>
        ))}
      </ol>

      <Tray className="max-w-3xl">
        <Card className="p-6">
          {step === 0 && (
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Nome completo" htmlFor="name" error={errors.name} className="md:col-span-2">
                <Input id="name" value={data.name} onChange={set("name")} maxLength={120} autoComplete="off" invalid={!!errors.name} />
              </Field>
              <Field label="CPF" htmlFor="cpf" error={errors.cpf} hint="Armazenado criptografado">
                <Input id="cpf" value={data.cpf} onChange={set("cpf")} inputMode="numeric" maxLength={14} autoComplete="off" invalid={!!errors.cpf} placeholder="000.000.000-00" />
              </Field>
              <Field label="Matrícula" htmlFor="mat" error={errors.matricula} hint="Formato AA0000">
                <Input id="mat" value={data.matricula} onChange={set("matricula")} maxLength={6} autoComplete="off" invalid={!!errors.matricula} />
              </Field>
              <Field label="Empresa" htmlFor="company" error={errors.company}>
                <Input id="company" value={data.company} onChange={set("company")} maxLength={80} invalid={!!errors.company} />
              </Field>
              <Field label="Tipo" htmlFor="type">
                <Select id="type" value={data.type} onChange={set("type")}>
                  {Object.entries(PERSON_TYPE_LABEL).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Validade do cadastro" htmlFor="valid" error={errors.validUntil} hint={data.type === "visitante" ? "Visitante: máximo recomendado 1 dia" : undefined}>
                <Input id="valid" type="date" value={data.validUntil} onChange={set("validUntil")} invalid={!!errors.validUntil} />
              </Field>
            </div>
          )}

          {step === 1 && (
            <div className="flex flex-col gap-4">
              <p className="text-sm text-foreground/55">Capture 3 fotos com boa iluminação. O sistema checa nitidez e enquadramento antes de aceitar.</p>
              <div className="grid gap-3 sm:grid-cols-3">
                {SHOTS.map((label, i) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setShots((s) => s.map((v, j) => (j === i ? true : v)))}
                    className={cn(
                      "corner-squircle flex aspect-[4/5] flex-col items-center justify-center gap-2 rounded-2xl bg-background shadow-soft transition-shadow duration-150 outline-none hover:shadow-soft-md focus-visible:ring-2 focus-visible:ring-ring",
                      shots[i] && "ring-1 ring-emerald-400/60",
                    )}
                  >
                    {shots[i] ? <Check className="size-5 text-emerald-700 dark:text-emerald-300" /> : <Camera className="size-5 text-muted-foreground" />}
                    <span className="text-[13px] font-medium">{label}</span>
                    <MicroLabel className={shots[i] ? "text-emerald-700 dark:text-emerald-400/90" : undefined}>{shots[i] ? "qualidade ok" : "capturar"}</MicroLabel>
                  </button>
                ))}
              </div>
              {errors.shots && <FormMessage tone="error">{errors.shots}</FormMessage>}
              <div className="rounded-2xl bg-amber-400/[0.07] p-4 shadow-[0_0_0_1px_rgb(251_191_36/0.2)]">
                <MicroLabel className="text-amber-700 dark:text-amber-300">LGPD · dado biométrico</MicroLabel>
                <p className="mt-1 text-[13px]">A biometria facial é usada só para controle de acesso às áreas do porto, guardada pelo prazo do vínculo e excluída depois.</p>
                <Checkbox className="mt-3" checked={consent} onChange={(e) => setConsent(e.target.checked)} label="A pessoa leu e aceitou o termo de consentimento" />
              </div>
              {errors.consent && <FormMessage tone="error">{errors.consent}</FormMessage>}
            </div>
          )}

          {step === 2 && (
            <div className="grid gap-4 md:grid-cols-[1fr_200px]">
              <Field label="Código do colete" htmlFor="qr" error={errors.qrCode} hint="Escaneie o QR ou digite: COL-0000 / VIS-0000">
                <Input id="qr" value={data.qrCode} onChange={set("qrCode")} maxLength={8} autoComplete="off" invalid={!!errors.qrCode} className="font-mono uppercase" />
              </Field>
              <div className="flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl bg-background shadow-soft">
                <QrCode className="size-10 text-muted-foreground" />
                <MetaLabel>Leitor USB / câmera</MetaLabel>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="flex flex-col gap-4">
              <Field label="Cargo" htmlFor="role" error={errors.jobRoleId}>
                <Select id="role" value={data.jobRoleId} onChange={set("jobRoleId")} invalid={!!errors.jobRoleId}>
                  <option value="">Escolha</option>
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </Select>
              </Field>
              {role && (
                <div className="rounded-2xl bg-background p-4 shadow-soft-sm">
                  <MicroLabel>Regras herdadas do cargo</MicroLabel>
                  <p className="mt-1 text-[13px]">
                    {role.defaultStart} às {role.defaultEnd} · {daysLabel(role.days)} · {role.defaultAreaIds.length} áreas
                  </p>
                </div>
              )}
            </div>
          )}

          {step === 4 && (
            <dl className="grid gap-x-6 md:grid-cols-2">
              {[
                ["Nome", data.name],
                ["CPF", maskCpf(data.cpf)],
                ["Matrícula", data.matricula.toUpperCase()],
                ["Empresa", data.company],
                ["Tipo", PERSON_TYPE_LABEL[data.type]],
                ["Validade", data.validUntil],
                ["Fotos", shots.filter(Boolean).length + " de 3"],
                ["Colete", data.qrCode.toUpperCase()],
                ["Cargo", role?.name ?? "—"],
                ["LGPD", consent ? "aceito" : "pendente"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between border-t border-border/60 py-2.5">
                  <dt><MetaLabel>{k}</MetaLabel></dt>
                  <dd className="text-[13px]">{v || "—"}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-8 flex items-center justify-between border-t border-border/80 pt-4">
            {step > 0 ? (
              <Button variant="ghost" onClick={() => setStep(step - 1)}>Voltar</Button>
            ) : (
              <Link href="/pessoas" className="text-[13px] text-muted-foreground hover:text-foreground">Cancelar</Link>
            )}
            {step < 4 ? (
              <Button arrow="right" onClick={() => validate(step) && setStep(step + 1)}>Próximo</Button>
            ) : (
              <Button arrow="right" disabled={saving} onClick={save}>{saving ? "Salvando" : "Concluir cadastro"}</Button>
            )}
          </div>
        </Card>
      </Tray>
    </div>
  );
}
