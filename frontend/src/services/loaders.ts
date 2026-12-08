import { areasService } from "./areas.service";
import { camerasService } from "./cameras.service";
import { jobRolesService, peopleService } from "./people.service";
import { usersService } from "./users.service";
import { buildLookups } from "./lookups";

/** Carrega as listas de apoio e monta os índices usados pelas telas. */
export async function loadBase() {
  // Se um backend cair, a tela abre com a lista vazia em vez de quebrar tudo.
  const soft = <T,>(p: Promise<T[]>, what: string): Promise<T[]> =>
    p.catch((e: unknown) => {
      console.error(`[loadBase] ${what} indisponível:`, e instanceof Error ? e.message : e);
      return [];
    });
  const [people, areas, cameras, roles, users] = await Promise.all([
    soft(peopleService.list(), "pessoas"),
    soft(areasService.list(), "áreas"),
    soft(camerasService.list(), "câmeras"),
    soft(jobRolesService.list(), "cargos"),
    soft(usersService.list(), "usuários"),
  ]);
  // Cargos que vieram do backend como texto livre (Spring: "cargo") viram itens de consulta.
  const known = new Set(roles.map((r) => r.id));
  const extraRoles = [...new Set(people.map((p) => p.jobRoleId).filter((id) => id && !known.has(id)))].map((id) => ({
    id,
    name: id.startsWith("cargo:") ? id.slice(6) : id,
    defaultAreaIds: [],
    defaultStart: "00:00",
    defaultEnd: "23:59",
    days: [],
    headcount: 0,
  }));
  const allRoles = [...roles, ...extraRoles];
  const lookups = buildLookups({ people, areas, cameras, roles: allRoles, users });
  // O EPI Vision identifica o trabalhador pelo código/matrícula: também indexa por matrícula.
  for (const p of people) if (p.matricula && !lookups.people[p.matricula]) lookups.people[p.matricula] = lookups.people[p.id];
  return { people, areas, cameras, roles: allRoles, users, lookups };
}
