"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronRight, Search } from "lucide-react";
import type { JobRole, Person, PersonType } from "@/types/domain";
import { Avatar } from "@/components/ui/avatar";
import { Tag } from "@/components/ui/badges";
import { Input, Select } from "@/components/ui/form";
import { Empty } from "@/components/ui/kpi";
import { Tray } from "@/components/ui/surface";
import { PERSON_TYPE_LABEL } from "@/lib/labels";
import { cn, relative } from "@/lib/utils";

export function PeopleTable({ people, roles, nowMs, initialQuery = "" }: { people: Person[]; roles: JobRole[]; nowMs: number; initialQuery?: string }) {
  const [q, setQ] = useState(initialQuery.slice(0, 60));
  const [type, setType] = useState<PersonType | "todos">("todos");
  const [role, setRole] = useState("todos");
  const [status, setStatus] = useState<"todos" | Person["status"]>("todos");
  const roleName = useMemo(() => Object.fromEntries(roles.map((r) => [r.id, r.name])), [roles]);

  const term = q.trim().toLowerCase();
  const list = people.filter(
    (p) =>
      (!term || p.name.toLowerCase().includes(term) || p.matricula.toLowerCase().includes(term) || p.qrCode.toLowerCase().includes(term)) &&
      (type === "todos" || p.type === type) &&
      (role === "todos" || p.jobRoleId === role) &&
      (status === "todos" || p.status === status),
  );

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <label htmlFor="pq" className="sr-only">Buscar</label>
          <Input id="pq" value={q} onChange={(e) => setQ(e.target.value)} maxLength={60} placeholder="Nome, matrícula ou QR" className="pl-9" />
        </div>
        <Select aria-label="Tipo" value={type} onChange={(e) => setType(e.target.value as PersonType | "todos")} className="w-40">
          <option value="todos">Todos os tipos</option>
          {Object.entries(PERSON_TYPE_LABEL).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </Select>
        <Select aria-label="Cargo" value={role} onChange={(e) => setRole(e.target.value)} className="w-52">
          <option value="todos">Todos os cargos</option>
          {roles.map((r) => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </Select>
        <Select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="w-36">
          <option value="todos">Todo status</option>
          <option value="ativo">Ativos</option>
          <option value="bloqueado">Bloqueados</option>
        </Select>
        <span className="ml-auto font-mono text-[10px] tracking-wider text-muted-foreground uppercase">{list.length} pessoas</span>
      </div>

      <Tray>
        <div className="corner-squircle overflow-hidden rounded-2xl bg-muted shadow-soft">
          <div className="hidden grid-cols-[1.6fr_1.2fr_1fr_120px_110px_110px_20px] gap-3 border-b border-border/80 px-4 py-2.5 md:grid">
            {["Pessoa", "Cargo", "Empresa", "Colete QR", "Status", "Última passagem", ""].map((h) => (
              <span key={h} className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">{h}</span>
            ))}
          </div>
          {list.length === 0 && <Empty title="Ninguém encontrado">Ajuste a busca ou os filtros.</Empty>}
          <ul>
            {list.map((p) => (
              <li key={p.id} className="border-t border-border/60 first:border-t-0">
                <Link
                  href={`/pessoas/${p.id}`}
                  className="group grid grid-cols-1 gap-1 px-4 py-3 outline-none transition-colors duration-150 hover:bg-white/[0.03] focus-visible:bg-white/[0.04] md:grid-cols-[1.6fr_1.2fr_1fr_120px_110px_110px_20px] md:items-center md:gap-3"
                >
                  <span className="flex items-center gap-3">
                    <Avatar name={p.name} hue={p.hue} size={32} />
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-medium">{p.name}</span>
                      <span className="block font-mono text-[11px] text-muted-foreground">{p.matricula} · {p.cpf}</span>
                    </span>
                  </span>
                  <span className="truncate text-[13px]">{roleName[p.jobRoleId]}</span>
                  <span className="truncate text-[13px] text-muted-foreground">{p.company} · {PERSON_TYPE_LABEL[p.type]}</span>
                  <span><Tag>{p.qrCode}</Tag></span>
                  <span className={cn("font-pixel text-[10px] tracking-wider uppercase", p.status === "ativo" ? "text-emerald-700 dark:text-emerald-400/90" : "text-rose-700 dark:text-rose-400")}>{p.status}</span>
                  <span className="font-mono text-[11px] text-muted-foreground">{p.lastPassageAt ? relative(p.lastPassageAt, nowMs) : "—"}</span>
                  <ChevronRight className="hidden size-4 text-muted-foreground md:block" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Tray>
    </>
  );
}
