"use client";

import Link from "next/link";
import { RotateCw, ServerCrash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, Tray } from "@/components/ui/surface";

/** Quando um backend falha ao montar a tela. Detalhes técnicos ficam só no log do servidor. */
export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Tray className="mx-auto mt-10 max-w-lg">
      <Card className="items-start gap-3 p-6">
        <ServerCrash className="size-6 text-rose-600 dark:text-rose-400" />
        <h1 className="text-xl font-[450] tracking-[-0.04em]">Um serviço não respondeu</h1>
        <p className="text-[13px] text-muted-foreground">
          A tela depende de um backend que está fora do ar ou recusou o acesso. Tente de novo ou veja quais serviços estão respondendo.
        </p>
        <div className="flex gap-2">
          <Button icon={<RotateCw className="size-4" />} onClick={reset}>Tentar de novo</Button>
          <Link href="/config/servicos" className="inline-flex h-10 items-center rounded-full px-4 text-sm text-muted-foreground hover:bg-muted">Status dos serviços</Link>
        </div>
      </Card>
    </Tray>
  );
}
