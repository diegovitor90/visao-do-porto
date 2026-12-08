import type { Area, Camera, JobRole, Person } from "@/types/domain";
import type { PublicUser } from "./users.service";

/** Índices por id, para resolver nomes nas telas sem varrer listas. */
export interface Lookups {
  people: Record<string, Pick<Person, "id" | "name" | "jobRoleId" | "hue" | "qrCode" | "matricula">>;
  areas: Record<string, Pick<Area, "id" | "name" | "code" | "level">>;
  cameras: Record<string, Pick<Camera, "id" | "code" | "name" | "areaId" | "status">>;
  roles: Record<string, Pick<JobRole, "id" | "name">>;
  users: Record<string, Pick<PublicUser, "id" | "name" | "role">>;
}

export function buildLookups(d: {
  people?: Person[];
  areas?: Area[];
  cameras?: Camera[];
  roles?: JobRole[];
  users?: PublicUser[];
}): Lookups {
  const by = <T extends { id: string }, K extends keyof T>(list: T[] | undefined, keys: K[]) =>
    Object.fromEntries(
      (list ?? []).map((x) => [x.id, Object.fromEntries(keys.map((k) => [k, x[k]])) as Pick<T, K>]),
    ) as Record<string, Pick<T, K>>;
  return {
    people: by(d.people, ["id", "name", "jobRoleId", "hue", "qrCode", "matricula"]),
    areas: by(d.areas, ["id", "name", "code", "level"]),
    cameras: by(d.cameras, ["id", "code", "name", "areaId", "status"]),
    roles: by(d.roles, ["id", "name"]),
    users: by(d.users, ["id", "name", "role"]),
  };
}
