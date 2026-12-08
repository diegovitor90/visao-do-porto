import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { usersService } from "@/services/users.service";
import { UsersAdmin } from "./users-admin";

export const metadata: Metadata = { title: "Usuários e perfis" };

export default async function UsersPage() {
  await requireSession("users:manage");
  return <UsersAdmin initial={await usersService.list()} />;
}
