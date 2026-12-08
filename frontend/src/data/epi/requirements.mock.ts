import type { EpiRequirement } from "@/types/epi";
import { minutesAgo } from "../_time";

/**
 * Requisitos de EPI por área, operação e função (EXEMPLO, não é a norma interna da EMAP).
 * Nulo em operation/jobRoleId = vale para todos naquela área.
 */
export const epiRequirementsMock: EpiRequirement[] = [
  { id: "req_b101", areaId: "a_b101", operation: null, jobRoleId: null, items: ["capacete", "colete", "botina", "protetor_auricular"], note: null, version: 3, updatedAt: minutesAgo(60 * 24 * 12), updatedById: "u_gestor" },
  { id: "req_b101_altura", areaId: "a_b101", operation: "Trabalho em altura (porão)", jobRoleId: null, items: ["capacete", "colete", "botina", "cinto", "luva"], note: "NR-35: cinto tipo paraquedista.", version: 1, updatedAt: minutesAgo(60 * 24 * 30), updatedById: "u_gestor" },
  { id: "req_b102", areaId: "a_b102", operation: null, jobRoleId: null, items: ["capacete", "colete", "botina", "oculos", "luva"], note: "Berço com operação de GLP.", version: 2, updatedAt: minutesAgo(60 * 24 * 5), updatedById: "u_gestor" },
  { id: "req_b106", areaId: "a_b106", operation: "Conexão de mangote", jobRoleId: null, items: ["capacete", "colete", "botina", "oculos", "luva"], note: null, version: 1, updatedAt: minutesAgo(60 * 24 * 40), updatedById: "u_gestor" },
  { id: "req_b98", areaId: "a_b98", operation: null, jobRoleId: null, items: ["capacete", "colete", "botina", "oculos", "cinto"], note: "Canteiro de obras do berço 98.", version: 1, updatedAt: minutesAgo(60 * 24 * 90), updatedById: "u_gestor" },
  { id: "req_tegram_patio", areaId: "a_tegram", operation: null, jobRoleId: "r_patio", items: ["capacete", "colete", "botina", "protetor_auricular", "mascara"], note: "Poeira de grãos.", version: 2, updatedAt: minutesAgo(60 * 24 * 8), updatedById: "u_gestor" },
  { id: "req_iqi16", areaId: "a_iqi16", operation: null, jobRoleId: null, items: ["capacete", "colete", "botina", "mascara"], note: "Fertilizantes.", version: 1, updatedAt: minutesAgo(60 * 24 * 20), updatedById: "u_gestor" },
  { id: "req_liq", areaId: "a_liq", operation: null, jobRoleId: null, items: ["capacete", "colete", "botina", "oculos", "luva", "mascara"], note: "Parque de tancagem de combustíveis.", version: 4, updatedAt: minutesAgo(60 * 24 * 3), updatedById: "u_super" },
];
