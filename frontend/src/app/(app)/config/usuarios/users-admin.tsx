"use client";

import { useState } from "react";
import { UserPlus, X } from "lucide-react";
import type { Role } from "@/types/domain";
import { usersService, type PublicUser } from "@/services/users.service";
import { useSession } from "@/components/shell/session-provider";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input, Select } from "@/components/ui/form";
import { Tray } from "@/components/ui/surface";
import { MetaLabel } from "@/components/ui/typography";
import { ROLE_LABEL, ROLES } from "@/lib/auth/permissions";
import { maskEmail } from "@/lib/security/mask";
import { fieldErrors, inviteSchema, type FieldErrors } from "@/lib/validation";
import { cn } from "@/lib/utils";

export function UsersAdmin({ initial }: { initial: PublicUser[] }) {
  const { actor, session } = useSession();
  const [users, setUsers] = useState(initial);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  async function toggle(u: PublicUser) {
    setMsg(null);
    try {
      const next = u.status === "ativo" ? "suspenso" : "ativo";
      await usersService.setStatus(u.id, next, actor);
      setUsers((l) => l.map((x) => (x.id === u.id ? { ...x, status: next } : x)));
      setMsg({ tone: "ok", text: `${u.name} ${next === "suspenso" ? "suspenso. Sessões ativas serão encerradas." : "reativado."}` });
    } catch (e) {
      setMsg({ tone: "error", text: e instanceof Error ? e.message : "Falha" });
    }
  }

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <MetaLabel>{users.length} usuários · e-mails mascarados</MetaLabel>
        <Button icon={<UserPlus className="size-4" />} onClick={() => setOpen(true)}>Convidar usuário</Button>
      </div>
      {msg && <div className="mb-4"><FormMessage tone={msg.tone}>{msg.text}</FormMessage></div>}
      <Tray>
        <div className="corner-squircle overflow-hidden rounded-2xl bg-muted shadow-soft">
          <div className="hidden grid-cols-[1.4fr_1fr_1.6fr_60px_90px_110px] gap-3 border-b border-border/80 px-4 py-2.5 md:grid">
            {["Nome", "Perfil", "Áreas sob responsabilidade", "2FA", "Status", ""].map((h) => (
              <span key={h} className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">{h}</span>
            ))}
          </div>
          <ul>
            {users.map((u) => (
              <li key={u.id} className="grid grid-cols-1 gap-1 border-t border-border/60 px-4 py-3 first:border-t-0 md:grid-cols-[1.4fr_1fr_1.6fr_60px_90px_110px] md:items-center md:gap-3">
                <span>
                  <span className="block text-[13px] font-medium">{u.name}{u.id === session.id && <span className="ml-2 text-xs text-muted-foreground">(você)</span>}</span>
                  <span className="block font-mono text-[11px] text-muted-foreground">{u.matricula} · {maskEmail(u.email)}</span>
                </span>
                <span className="text-[13px]">{ROLE_LABEL[u.role]}</span>
                <span className="truncate text-[13px] text-muted-foreground">{u.scope}</span>
                <span className={cn("font-pixel text-[10px] uppercase", u.mfa ? "text-emerald-700 dark:text-emerald-400/90" : "text-amber-700 dark:text-amber-400")}>{u.mfa ? "sim" : "não"}</span>
                <span className={cn("font-pixel text-[10px] uppercase", u.status === "ativo" ? "text-emerald-700 dark:text-emerald-400/90" : "text-rose-700 dark:text-rose-400")}>{u.status}</span>
                <span>
                  <Button size="sm" variant="ghost" disabled={u.id === session.id} onClick={() => toggle(u)}>
                    {u.status === "ativo" ? "Suspender" : "Reativar"}
                  </Button>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Tray>
      {open && (
        <InviteDrawer
          canCreateSuper={session.role === "superadmin"}
          onClose={() => setOpen(false)}
          onInvited={(u) => {
            setUsers((l) => [...l, u]);
            setOpen(false);
            setMsg({ tone: "ok", text: `Convite enviado para ${maskEmail(u.email)}. O 2FA é obrigatório no primeiro acesso.` });
          }}
        />
      )}
    </>
  );
}

function InviteDrawer({ canCreateSuper, onClose, onInvited }: { canCreateSuper: boolean; onClose: () => void; onInvited: (u: PublicUser) => void }) {
  const { actor } = useSession();
  const [f, setF] = useState({ name: "", email: "", matricula: "", role: "operador" as Role, scope: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);

  async function submit() {
    const parsed = inviteSchema.safeParse(f);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setBusy(true);
    try {
      onInvited(await usersService.invite(parsed.data, actor));
    } catch (e) {
      setErrors({ _: e instanceof Error ? e.message : "Falha" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="inv-title">
      <button aria-label="Fechar" tabIndex={-1} className="absolute inset-0 cursor-default bg-black/50" onClick={onClose} />
      <aside className="animate-drawer relative flex h-full w-full max-w-md flex-col gap-4 overflow-y-auto border-l border-border/80 bg-background p-6">
        <div className="flex items-center justify-between">
          <h2 id="inv-title" className="text-xl font-[450] tracking-[-0.04em]">Convidar usuário</h2>
          <button onClick={onClose} className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"><X className="size-4" /><span className="sr-only">Fechar</span></button>
        </div>
        <Field label="Nome" htmlFor="iname" error={errors.name}><Input id="iname" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} maxLength={80} invalid={!!errors.name} /></Field>
        <Field label="E-mail corporativo" htmlFor="iemail" error={errors.email}><Input id="iemail" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} maxLength={120} invalid={!!errors.email} /></Field>
        <Field label="Matrícula" htmlFor="imat" error={errors.matricula}><Input id="imat" value={f.matricula} onChange={(e) => setF({ ...f, matricula: e.target.value })} maxLength={6} invalid={!!errors.matricula} /></Field>
        <Field label="Perfil" htmlFor="irole" hint={canCreateSuper ? undefined : "Só superadmin cria superadmin"}>
          <Select id="irole" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value as Role })}>
            {ROLES.filter((r) => canCreateSuper || r !== "superadmin").map((r) => (
              <option key={r} value={r}>{ROLE_LABEL[r]}</option>
            ))}
          </Select>
        </Field>
        <Field label="Escopo (áreas sob responsabilidade)" htmlFor="iscope" error={errors.scope}><Input id="iscope" value={f.scope} onChange={(e) => setF({ ...f, scope: e.target.value })} maxLength={120} invalid={!!errors.scope} /></Field>
        {errors._ && <FormMessage tone="error">{errors._}</FormMessage>}
        <Button arrow="right" disabled={busy} onClick={submit} className="self-start">{busy ? "Enviando" : "Enviar convite"}</Button>
      </aside>
    </div>
  );
}
