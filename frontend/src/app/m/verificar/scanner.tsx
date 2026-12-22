"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronRight, QrCode, Search } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { MetaLabel, MicroLabel } from "@/components/ui/typography";

interface P {
  id: string;
  name: string;
  matricula: string;
  qrCode: string;
  hue: number;
  role: string;
}

/**
 * Leitura do QR do colete (simulada) e busca por nome, matrícula ou QR.
 * Integração: trocar o "Simular leitura" pela câmera do aparelho (BarcodeDetector/ZXing) no app nativo ou PWA.
 */
export function Scanner({ people }: { people: P[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [reading, setReading] = useState(false);
  const term = q.trim().toLowerCase();
  const list = term ? people.filter((p) => `${p.name} ${p.matricula} ${p.qrCode}`.toLowerCase().includes(term)).slice(0, 6) : [];

  function simulate() {
    setReading(true);
    const p = people[Math.floor(Math.random() * people.length)];
    setTimeout(() => router.push(`/m/pessoa/${p.id}?via=qr`), 900);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="corner-squircle relative aspect-square overflow-hidden rounded-[1.75rem] bg-[#0b0b0b] shadow-soft">
        <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 45%, rgb(22 130 197 / 0.18), transparent 65%)" }} />
        <div aria-hidden className="absolute inset-[18%] rounded-3xl">
          {["left-0 top-0 border-l-2 border-t-2 rounded-tl-3xl", "right-0 top-0 border-r-2 border-t-2 rounded-tr-3xl", "left-0 bottom-0 border-l-2 border-b-2 rounded-bl-3xl", "right-0 bottom-0 border-r-2 border-b-2 rounded-br-3xl"].map((c) => (
            <span key={c} className={`absolute size-10 border-brand-sky ${c}`} />
          ))}
          <span className="animate-scan absolute inset-x-3 top-0 h-1/4 bg-gradient-to-b from-transparent via-brand-sky/25 to-transparent" />
        </div>
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 p-5">
          <MetaLabel className="text-white/70">{reading ? "Lendo QR do colete..." : "Aponte para o QR do colete"}</MetaLabel>
          <Button onClick={simulate} disabled={reading} icon={<QrCode className="size-4" />} className="h-11 w-full max-w-60">
            {reading ? "Lendo" : "Simular leitura"}
          </Button>
        </div>
      </div>

      <div>
        <MicroLabel className="px-1">Ou busque</MicroLabel>
        <div className="relative mt-2">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
          <label htmlFor="mq" className="sr-only">Nome, matrícula ou QR</label>
          <Input id="mq" value={q} onChange={(e) => setQ(e.target.value)} maxLength={40} autoComplete="off" placeholder="Nome, matrícula ou QR" className="h-12 pl-11 text-base" />
        </div>
        <ul className="mt-2 flex flex-col gap-2">
          {list.map((p) => (
            <li key={p.id}>
              <Link href={`/m/pessoa/${p.id}`} className="flex items-center gap-3 rounded-2xl bg-muted p-3 shadow-soft active:scale-[0.99]">
                <Avatar name={p.name} hue={p.hue} size={40} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{p.name}</span>
                  <span className="block font-mono text-[11px] text-muted-foreground">{p.matricula} · {p.qrCode} · {p.role}</span>
                </span>
                <ChevronRight className="size-4 text-muted-foreground" />
              </Link>
            </li>
          ))}
          {term && list.length === 0 && <li className="px-1 text-sm text-muted-foreground">Ninguém encontrado.</li>}
        </ul>
      </div>
    </div>
  );
}
