import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { areasService } from "@/services/areas.service";
import { jobRolesService } from "@/services/people.service";
import { RolesAdmin } from "./roles-admin";

export const metadata: Metadata = { title: "Cargos e grupos" };

export default async function RolesPage() {
  await requireSession("roles:edit");
  const [roles, areas] = await Promise.all([jobRolesService.list(), areasService.list()]);
  return <RolesAdmin initial={roles} areas={areas} />;
}
