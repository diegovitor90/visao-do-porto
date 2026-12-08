import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/server";
import { loadBase } from "@/services/loaders";
import { notificationsService } from "@/services/users.service";
import { NotificationsAdmin } from "./notifications-admin";

export const metadata: Metadata = { title: "Notificações" };

export default async function NotificationsPage() {
  await requireSession("notifications:edit");
  const [{ lookups }, rules, shifts] = await Promise.all([loadBase(), notificationsService.rules(), notificationsService.shifts()]);
  return <NotificationsAdmin initial={rules} shifts={shifts} lookups={lookups} />;
}
