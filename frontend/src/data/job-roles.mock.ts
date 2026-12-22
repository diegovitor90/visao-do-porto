import type { JobRole } from "@/types/domain";

export const jobRolesMock: JobRole[] = [
  { id: "r_patio", name: "Operador de Pátio", defaultAreaIds: ["a_tegram", "a_tpsl", "a_pan"], defaultStart: "06:00", defaultEnd: "14:00", days: [1, 2, 3, 4, 5], headcount: 48 },
  { id: "r_guindaste", name: "Operador de Guindaste", defaultAreaIds: ["a_b99", "a_b100", "a_b101", "a_b102", "a_b103", "a_b104", "a_b105", "a_pan"], defaultStart: "06:00", defaultEnd: "18:00", days: [1, 2, 3, 4, 5, 6], headcount: 22 },
  { id: "r_vigilante", name: "Vigilante", defaultAreaIds: ["a_b98", "a_b99", "a_b100", "a_b101", "a_b102", "a_b103", "a_b104", "a_b105", "a_b106", "a_b108", "a_tegram", "a_tpsl", "a_iqi16", "a_liq", "a_adm", "a_pan", "a_pas"], defaultStart: "00:00", defaultEnd: "23:59", days: [0, 1, 2, 3, 4, 5, 6], headcount: 36 },
  { id: "r_manut", name: "Manutenção", defaultAreaIds: ["a_tegram", "a_tpsl", "a_iqi16", "a_b105", "a_liq", "a_pas"], defaultStart: "07:00", defaultEnd: "17:00", days: [1, 2, 3, 4, 5], headcount: 18 },
  { id: "r_adm", name: "Administrativo", defaultAreaIds: ["a_adm", "a_pan", "a_pas"], defaultStart: "08:00", defaultEnd: "18:00", days: [1, 2, 3, 4, 5], headcount: 64 },
  { id: "r_visit", name: "Visitante", defaultAreaIds: ["a_adm", "a_pan"], defaultStart: "09:00", defaultEnd: "17:00", days: [1, 2, 3, 4, 5], headcount: 7 },
];
