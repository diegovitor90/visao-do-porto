import type { JobRole, Person } from "@/types/domain";
import { peopleMock } from "@/data/people.mock";
import { jobRolesMock } from "@/data/job-roles.mock";
import { assertCan, type Actor } from "@/lib/auth/guard";
import { ApiError, mock, mockId } from "./_client";
import { call, isReal } from "./backend";
import { hash, toAreaId } from "./epi/mappers";

/**
 * Pessoas. Com SPRING_API_URL ligado, o cadastro vem do Spring Boot (/trabalhadores).
 * O Spring ainda não guarda CPF, QR do colete nem validade: esses campos ficam vazios.
 */
interface TrabalhadorOut {
  id: string;
  nome: string;
  matricula: string;
  empresa: string;
  setor: string | null;
  cargo: string | null;
  ativo: boolean;
}

function roleIdFor(cargo: string | null): string {
  if (!cargo) return "";
  const hit = jobRolesMock.find((r) => r.name.toLowerCase() === cargo.trim().toLowerCase());
  return hit ? hit.id : `cargo:${cargo.trim()}`;
}

function toPerson(t: TrabalhadorOut): Person {
  return {
    id: t.id,
    name: t.nome,
    cpf: "",
    matricula: t.matricula,
    company: t.empresa,
    type: /emap|vli/i.test(t.empresa) ? "funcionario" : "terceiro",
    jobRoleId: roleIdFor(t.cargo),
    qrCode: t.matricula,
    status: t.ativo ? "ativo" : "bloqueado",
    validUntil: "",
    hue: hash(t.id) % 360,
    lastPassageAt: null,
    homeAreaId: toAreaId(t.setor) || undefined,
  };
}

export const peopleService = {
  async list(): Promise<Person[]> {
    if (!isReal("spring")) return mock(peopleMock);
    return (await call<TrabalhadorOut[]>("spring", "/trabalhadores")).map(toPerson);
  },
  async get(id: string): Promise<Person | null> {
    if (!isReal("spring")) return mock(peopleMock.find((p) => p.id === id) ?? null);
    try {
      return toPerson(await call<TrabalhadorOut>("spring", `/trabalhadores/${encodeURIComponent(id)}`));
    } catch (e) {
      if (e instanceof ApiError && (e.status === 404 || e.status === 400)) return null;
      throw e;
    }
  },
  async create(input: Omit<Person, "id" | "hue" | "lastPassageAt" | "status">, actor: Actor): Promise<Person> {
    assertCan(actor, "people:edit");
    if (!isReal("spring")) return mock({ ...input, id: mockId("p"), hue: 200, lastPassageAt: null, status: "ativo" });
    const cargo = jobRolesMock.find((r) => r.id === input.jobRoleId)?.name ?? (input.jobRoleId.startsWith("cargo:") ? input.jobRoleId.slice(6) : null);
    const out = await call<TrabalhadorOut>("spring", "/trabalhadores", {
      method: "POST",
      body: JSON.stringify({ nome: input.name, matricula: input.matricula, empresa: input.company, cargo, setor: null }),
    });
    return toPerson(out);
  },
  async setStatus(id: string, status: Person["status"], actor: Actor): Promise<void> {
    assertCan(actor, "people:edit");
    if (!isReal("spring")) return mock(undefined);
    await call("spring", `/trabalhadores/${encodeURIComponent(id)}/ativo`, { method: "PATCH", body: JSON.stringify({ ativo: status === "ativo" }) });
  },
  /** Revela CPF completo: exige permissão e gera evento de auditoria no backend. */
  async revealCpf(id: string, actor: Actor): Promise<string> {
    assertCan(actor, "people:sensitive");
    if (!isReal("spring")) return mock(peopleMock.find((p) => p.id === id)?.cpf ?? "");
    throw new ApiError(501, "O cadastro do Spring ainda não guarda CPF.");
  },
};

/** Cargos: o backend dela usa cargo como texto livre; a grade de cargos continua no front. */
export const jobRolesService = {
  list(): Promise<JobRole[]> {
    return mock(jobRolesMock);
  },
  async update(role: JobRole, actor: Actor): Promise<JobRole> {
    assertCan(actor, "roles:edit");
    return mock(role);
  },
};
