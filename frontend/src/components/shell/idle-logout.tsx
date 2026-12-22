"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

const IDLE_MS = 15 * 60_000; // encerra após 15 min sem interação
const WARN_MS = 60_000; // avisa 1 min antes

/** Logout automático por inatividade (posto de vigilância não pode ficar logado sem ninguém). */
export function IdleLogout() {
  const router = useRouter();
  const [warning, setWarning] = useState(false);
  const [left, setLeft] = useState(60);
  const last = useRef(Date.now());
  const warned = useRef(false);

  useEffect(() => {
    // Só grava o horário. Não re-renderiza a cada movimento do mouse.
    const bump = () => {
      last.current = Date.now();
      if (warned.current) {
        warned.current = false;
        setWarning(false);
      }
    };
    const events = ["mousemove", "keydown", "pointerdown", "scroll", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, bump, { passive: true }));

    const t = window.setInterval(async () => {
      const idle = Date.now() - last.current;
      if (idle >= IDLE_MS) {
        window.clearInterval(t);
        await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
        router.replace("/login?motivo=inatividade");
        router.refresh();
      } else if (idle >= IDLE_MS - WARN_MS) {
        warned.current = true;
        setWarning(true);
        setLeft(Math.ceil((IDLE_MS - idle) / 1000));
      }
    }, 1000);

    return () => {
      window.clearInterval(t);
      events.forEach((e) => window.removeEventListener(e, bump));
    };
  }, [router]);

  if (!warning) return null;
  return (
    <div role="alertdialog" aria-live="assertive" className="fixed right-6 bottom-6 z-50 w-80 rounded-2xl bg-muted p-4 shadow-soft-md">
      <p className="font-pixel text-[10px] tracking-wider text-amber-700 dark:text-amber-400 uppercase">Sessão inativa</p>
      <p className="mt-1 text-sm font-medium">Você será desconectado em {left}s.</p>
      <p className="mt-1 text-xs font-light text-muted-foreground">Qualquer interação mantém a sessão ativa.</p>
      <Button size="sm" variant="secondary" className="mt-3" onClick={() => (last.current = Date.now())}>
        Continuar conectado
      </Button>
    </div>
  );
}
