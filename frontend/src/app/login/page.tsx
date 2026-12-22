import { Suspense } from "react";
import type { Metadata } from "next";
import { Dither } from "@/components/ui/dither";
import { RadarToShip } from "@/components/brand/radar-to-ship";
import { Wordmark } from "@/components/shell/logo";
import { Eyebrow, MetaLabel, PixelPhrase } from "@/components/ui/typography";
import { LoginForm } from "./login-form";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { isReal } from "@/lib/backend/registry";

export const metadata: Metadata = { title: "Entrar" };

const DEMO = [
  ["SA0001", "Superadmin"],
  ["AD0001", "Administrador"],
  ["GS0001", "Gestor"],
  ["OP0001", "Operador"],
  ["AG0001", "Agente (celular)"],
];

export default function LoginPage() {
  return (
    <div className="grid min-h-svh lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden p-3 lg:block">
        <div className="corner-squircle relative flex h-full flex-col overflow-hidden rounded-[2rem] bg-muted p-10 shadow-soft">
          <div className="pointer-events-none absolute inset-0 opacity-[0.18]">
            <Dither color="#a1a1a1" />
          </div>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ background: "radial-gradient(60% 50% at 50% 42%, rgb(22 130 197 / 0.12), transparent 70%)" }}
          />
          <div className="relative">
            <Wordmark height={34} />
          </div>
          <div className="relative flex flex-1 items-center justify-center pb-10">
            <RadarToShip size={300} />
          </div>
          <div className="relative max-w-lg">
            <Eyebrow className="mb-4 text-brand-blue dark:text-brand-sky/80">VLI · Porto do Itaqui</Eyebrow>
            <h1 className="text-5xl leading-[1.05] font-[450] tracking-[-0.06em] text-balance">
              Acesso sob <PixelPhrase>controle</PixelPhrase>
            </h1>
            <p className="ms-1 mt-4 text-lg tracking-tight text-balance">
              <span className="font-medium text-foreground">Rosto e QR do colete em cada passagem.</span>{" "}
              <span className="text-foreground/55">Regras por pessoa, cargo, área e horário, com alerta imediato para a central e para o campo.</span>
            </p>
          </div>
        </div>
      </section>

      <section className="relative flex flex-col items-center justify-center px-6 py-12">
        <ThemeToggle className="absolute top-5 right-5" />
        <div className="mb-14 flex w-full max-w-sm flex-col items-start gap-8 lg:hidden">
          <Wordmark />
          <RadarToShip size={140} />
        </div>
        <div className="mb-8 w-full max-w-sm">
          <Eyebrow className="mb-3">Visão do Porto · Central de operações</Eyebrow>
          <h2 className="text-3xl font-[450] tracking-[-0.06em]">Entrar</h2>
          <p className="ms-0.5 mt-2 text-sm text-foreground/55">Use sua matrícula corporativa. Acesso monitorado e registrado.</p>
        </div>
        <Suspense>
          <LoginForm />
        </Suspense>

        {isReal("auth") ? (
          <p className="mt-10 w-full max-w-sm text-xs text-muted-foreground">Use o usuário e a senha do sistema (login do EPI Vision).</p>
        ) : (
        <div className="mt-10 w-full max-w-sm rounded-2xl border border-dashed border-border p-4">
            <MetaLabel>Contas de demonstração · senha Itaqui@2026</MetaLabel>
            <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
              {DEMO.map(([m, r]) => (
                <li key={m} className="flex justify-between gap-2 text-xs">
                  <span className="font-mono">{m}</span>
                  <span className="text-muted-foreground">{r}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
