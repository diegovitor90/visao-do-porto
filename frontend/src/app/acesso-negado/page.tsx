import { Lock, Smartphone } from "lucide-react";
import { getSession } from "@/lib/auth/server";
import { ROLE_LABEL } from "@/lib/auth/permissions";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/typography";
import { LogoutButton } from "./logout-button";

export default async function AccessDenied({ searchParams }: { searchParams: Promise<{ motivo?: string }> }) {
  const { motivo } = await searchParams;
  const session = await getSession();
  const mobile = motivo === "mobile";

  return (
    <div className="flex min-h-svh items-center justify-center px-6">
      <div className="corner-squircle w-full max-w-md rounded-[1.5rem] bg-muted p-8 shadow-soft">
        <span className="inline-flex size-10 items-center justify-center rounded-full bg-background shadow-soft-sm">
          {mobile ? <Smartphone className="size-4" /> : <Lock className="size-4" />}
        </span>
        <Eyebrow className="mt-6 mb-2">{mobile ? "App móvel" : "Acesso negado"}</Eyebrow>
        <h1 className="text-2xl font-[450] tracking-[-0.05em]">
          {mobile ? "Seu perfil usa o app do celular" : "Seu perfil não tem acesso a esta tela"}
        </h1>
        <p className="mt-2 text-sm text-foreground/55">
          {mobile
            ? "O perfil Agente de campo consulta acessos, pede liberações e responde alertas pelo celular (fase 2 do projeto)."
            : `Perfil atual: ${session ? ROLE_LABEL[session.role] : "sem sessão"}. Peça ao administrador se precisar desta permissão.`}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {!mobile && session && (
            <ButtonLink href="/dashboard" arrow="right">
              Voltar ao início
            </ButtonLink>
          )}
          {session ? <LogoutButton /> : <ButtonLink href="/login">Entrar</ButtonLink>}
        </div>
      </div>
    </div>
  );
}
