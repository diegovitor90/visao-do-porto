import type { AccessRule, Person, Weekday } from "@/types/domain";
import { rulesMock } from "@/data/rules.mock";
import { assertCan, type Actor } from "@/lib/auth/guard";
import { daysLabel, toMinutes } from "@/lib/utils";
import { USE_MOCK, http, mock, mockId } from "./_client";

export interface RuleConflict {
  a: AccessRule;
  b: AccessRule;
  areaId: string;
  reason: string;
}

/** Duas regras conflitam se cobrem a mesma área, em dias comuns, com horários diferentes que se sobrepõem. */
export function findConflicts(rules: AccessRule[], personRoleOf: (personId: string) => string | undefined): RuleConflict[] {
  const out: RuleConflict[] = [];
  const subject = (r: AccessRule) => (r.targetType === "cargo" ? r.targetId : personRoleOf(r.targetId));
  for (let i = 0; i < rules.length; i++) {
    for (let j = i + 1; j < rules.length; j++) {
      const a = rules[i];
      const b = rules[j];
      if (subject(a) !== subject(b)) continue;
      const shared = a.areaIds.filter((x) => b.areaIds.includes(x));
      const days = a.days.filter((d) => b.days.includes(d));
      if (!shared.length || !days.length) continue;
      const overlap = toMinutes(a.start) < toMinutes(b.end) && toMinutes(b.start) < toMinutes(a.end);
      const same = a.start === b.start && a.end === b.end;
      if (overlap && !same) {
        for (const areaId of shared) out.push({ a, b, areaId, reason: `Janelas ${a.start}-${a.end} e ${b.start}-${b.end} se sobrepõem` });
      }
    }
  }
  return out;
}

export const rulesService = {
  list(): Promise<AccessRule[]> {
    return USE_MOCK ? mock(rulesMock) : http("/rules");
  },
  async publish(input: Omit<AccessRule, "id" | "version" | "publishedAt" | "publishedById" | "validFrom">, actor: Actor): Promise<AccessRule> {
    assertCan(actor, "rules:edit");
    const now = new Date().toISOString();
    if (USE_MOCK)
      return mock({ ...input, id: mockId("rule"), version: 1, publishedAt: now, publishedById: actor.id, validFrom: now });
    return http("/rules", { method: "POST", body: JSON.stringify(input) });
  },
};

export interface AccessCheck {
  allowed: boolean;
  reason: string;
  rule: AccessRule | null;
}

const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Pode entrar na área agora? Considera bloqueio, validade, dias e janela de horário (fuso de São Luís). */
export function checkAccess(person: Pick<Person, "id" | "jobRoleId" | "status">, areaId: string, rules: AccessRule[], at: Date): AccessCheck {
  if (person.status !== "ativo") return { allowed: false, reason: "Cadastro bloqueado", rule: null };
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", weekday: "short", hour12: false }).formatToParts(at);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const nowMin = (Number(get("hour")) % 24) * 60 + Number(get("minute"));
  const wd = WD.indexOf(get("weekday")) as Weekday;
  const candidates = rules.filter(
    (r) =>
      r.areaIds.includes(areaId) &&
      ((r.targetType === "cargo" && r.targetId === person.jobRoleId) || (r.targetType === "pessoa" && r.targetId === person.id)) &&
      (!r.validTo || new Date(r.validTo) > at),
  );
  if (!candidates.length) return { allowed: false, reason: "Sem regra para esta área", rule: null };
  const ok = candidates.find((r) => r.days.includes(wd) && nowMin >= toMinutes(r.start) && nowMin <= toMinutes(r.end));
  if (ok) return { allowed: true, reason: `Liberado até ${ok.end}`, rule: ok };
  const r = candidates[0];
  return { allowed: false, reason: `Fora da janela: ${r.start} às ${r.end}, ${daysLabel(r.days)}`, rule: r };
}
