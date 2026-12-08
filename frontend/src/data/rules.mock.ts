import type { AccessRule } from "@/types/domain";
import { daysFromNow, hoursFromNow, minutesAgo } from "./_time";
import { jobRolesMock } from "./job-roles.mock";

// Regras base derivadas dos cargos + regras específicas por pessoa.
const fromJobRoles: AccessRule[] = jobRolesMock.map((r, i) => ({
  id: `rule_${r.id}`,
  targetType: "cargo" as const,
  targetId: r.id,
  areaIds: r.defaultAreaIds,
  start: r.defaultStart,
  end: r.defaultEnd,
  days: r.days,
  validFrom: minutesAgo(60 * 24 * 90),
  validTo: null,
  temporary: false,
  version: 3 + (i % 2),
  publishedById: "u_gestor",
  publishedAt: minutesAgo(60 * 24 * (10 + i)),
}));

export const rulesMock: AccessRule[] = [
  ...fromJobRoles,
  {
    id: "rule_tmp_ana_p3",
    targetType: "pessoa",
    targetId: "p_02",
    areaIds: ["a_iqi16"],
    start: "08:00",
    end: "18:00",
    days: [1, 2, 3, 4, 5],
    validFrom: minutesAgo(60 * 5),
    validTo: daysFromNow(1),
    temporary: true,
    version: 1,
    publishedById: "u_gestor",
    publishedAt: minutesAgo(60 * 5),
  },
  // Conflito proposital: sobrepõe a regra do cargo Manutenção no parque de granéis líquidos.
  {
    id: "rule_tmp_carla_liq",
    targetType: "pessoa",
    targetId: "p_05",
    areaIds: ["a_liq"],
    start: "13:00",
    end: "20:00",
    days: [1, 2, 3, 4, 5],
    validFrom: minutesAgo(60 * 2),
    validTo: hoursFromNow(30),
    temporary: true,
    version: 1,
    publishedById: "u_gestor",
    publishedAt: minutesAgo(60 * 2),
  },
];
