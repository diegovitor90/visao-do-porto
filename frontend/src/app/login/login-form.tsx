"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { KeyRound, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input } from "@/components/ui/form";
import { codeSchema, fieldErrors, loginSchema, type FieldErrors } from "@/lib/validation";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [step, setStep] = useState<"cred" | "2fa">("cred");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const codeRef = useRef<HTMLInputElement>(null);

  const reason = params.get("motivo");
  const banner =
    reason === "inatividade" ? "Sessão encerrada por inatividade." : params.get("expirada") ? "Sua sessão expirou. Entre novamente." : null;

  async function submitCred(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const parsed = loginSchema.safeParse({ matricula: fd.get("matricula"), password: fd.get("password") });
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setMsg(null);
    setBusy(true);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...parsed.data, next: params.get("next") }),
    }).catch(() => null);
    setBusy(false);
    const data = await res?.json().catch(() => null);
    if (!res || !res.ok) return setMsg(data?.error ?? "Falha de conexão.");
    if (data?.step === "done") {
      router.replace(data.redirect);
      router.refresh();
      return;
    }
    setStep("2fa");
    setTimeout(() => codeRef.current?.focus(), 50);
  }

  async function submitCode(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const parsed = codeSchema.safeParse({ code: String(fd.get("code") ?? "").replace(/\D/g, "") });
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setMsg(null);
    setBusy(true);
    const res = await fetch("/api/auth/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: parsed.data.code, next: params.get("next") }),
    }).catch(() => null);
    const data = await res?.json().catch(() => null);
    if (!res || !res.ok) {
      setBusy(false);
      if (res?.status === 401 && data?.error?.includes("expirada")) setStep("cred");
      return setMsg(data?.error ?? "Falha de conexão.");
    }
    router.replace(data.redirect);
    router.refresh();
  }

  return (
    <div className="w-full max-w-sm">
      {banner && step === "cred" && (
        <div className="mb-6">
          <FormMessage tone="info">{banner}</FormMessage>
        </div>
      )}

      {step === "cred" ? (
        <form onSubmit={submitCred} noValidate className="flex flex-col gap-4">
          <Field label="Matrícula ou usuário" htmlFor="matricula" error={errors.matricula}>
            <Input id="matricula" name="matricula" autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={40} invalid={!!errors.matricula} placeholder="OP0001" required />
          </Field>
          <Field label="Senha" htmlFor="password" error={errors.password}>
            <Input id="password" name="password" type="password" autoComplete="current-password" maxLength={128} invalid={!!errors.password} required />
          </Field>
          {msg && <FormMessage tone="error">{msg}</FormMessage>}
          <Button type="submit" size="lg" arrow="right" disabled={busy} className="mt-2 w-full">
            {busy ? "Verificando" : "Continuar"}
          </Button>
        </form>
      ) : (
        <form onSubmit={submitCode} noValidate className="flex flex-col gap-4">
          <div className="flex items-start gap-3 rounded-2xl bg-muted p-4 shadow-soft">
            <ShieldCheck className="mt-0.5 size-4 text-emerald-700 dark:text-emerald-300" />
            <div>
              <p className="text-sm font-medium">Verificação em duas etapas</p>
              <p className="mt-0.5 text-xs font-light text-muted-foreground">Digite o código de 6 dígitos do seu app autenticador.</p>
            </div>
          </div>
          <Field label="Código" htmlFor="code" error={errors.code} hint="Demo: 123456">
            <Input
              ref={codeRef}
              id="code"
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              invalid={!!errors.code}
              className="text-center font-mono text-lg tracking-[0.5em]"
              required
            />
          </Field>
          {msg && <FormMessage tone="error">{msg}</FormMessage>}
          <Button type="submit" size="lg" arrow="right" disabled={busy} className="mt-2 w-full" icon={<KeyRound className="size-4" />}>
            {busy ? "Entrando" : "Entrar"}
          </Button>
          <Button variant="link" onClick={() => { setStep("cred"); setMsg(null); }} className="self-center text-[13px]">
            Voltar
          </Button>
        </form>
      )}
    </div>
  );
}
