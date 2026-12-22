import type { NotificationRule, Shift, SystemUser } from "@/types/domain";
import { systemUsersMock } from "@/data/system-users.mock";
import { notificationRulesMock, shiftsMock } from "@/data/notifications.mock";
import { assertCan, type Actor } from "@/lib/auth/guard";
import { USE_MOCK, http, mock, mockId } from "./_client";

/** Usuário como a interface enxerga (sem nenhuma credencial). */
export type PublicUser = SystemUser;

export const usersService = {
  async list(): Promise<PublicUser[]> {
    return USE_MOCK ? mock(systemUsersMock) : http("/users");
  },
  async invite(input: Omit<PublicUser, "id" | "mfa" | "status">, actor: Actor): Promise<PublicUser> {
    assertCan(actor, "users:manage");
    if (input.role === "superadmin" && actor.role !== "superadmin") throw new Error("Só superadmin cria superadmin.");
    if (USE_MOCK) return mock({ ...input, id: mockId("u"), mfa: false, status: "ativo" as const });
    return http("/users/invite", { method: "POST", body: JSON.stringify(input) });
  },
  async setStatus(id: string, status: PublicUser["status"], actor: Actor): Promise<void> {
    assertCan(actor, "users:manage");
    if (id === actor.id) throw new Error("Você não pode suspender a própria conta.");
    if (USE_MOCK) return mock(undefined);
    return http(`/users/${encodeURIComponent(id)}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
  },
};

export const notificationsService = {
  rules(): Promise<NotificationRule[]> {
    return USE_MOCK ? mock(notificationRulesMock) : http("/notification-rules");
  },
  shifts(): Promise<Shift[]> {
    return USE_MOCK ? mock(shiftsMock) : http("/shifts");
  },
  async save(rules: NotificationRule[], actor: Actor): Promise<void> {
    assertCan(actor, "notifications:edit");
    if (USE_MOCK) return mock(undefined);
    return http("/notification-rules", { method: "PUT", body: JSON.stringify(rules) });
  },
};
