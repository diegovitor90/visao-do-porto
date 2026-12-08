import type { EpiTracker } from "@/types/epi";
import { minutesAgo } from "../_time";

/** Tags nos EPIs (posições no viewBox do mapa). FICTÍCIO. */
export const epiTrackersMock: EpiTracker[] = [
  { id: "tg_01", tag: "CAP-0112", item: "capacete", personId: "p_02", areaId: "a_tegram", x: 300, y: 300, lastSeenAt: minutesAgo(1), battery: 71, status: "divergente" },
  { id: "tg_02", tag: "COL-T0457", item: "colete", personId: "p_01", areaId: "a_b102", x: 430, y: 150, lastSeenAt: minutesAgo(0), battery: 88, status: "ok" },
  { id: "tg_03", tag: "CAP-0457", item: "capacete", personId: "p_01", areaId: "a_b102", x: 465, y: 172, lastSeenAt: minutesAgo(0), battery: 64, status: "ok" },
  { id: "tg_04", tag: "CINTO-0061", item: "cinto", personId: "p_06", areaId: "a_b98", x: 58, y: 160, lastSeenAt: minutesAgo(2), battery: 55, status: "ok" },
  { id: "tg_05", tag: "COL-T0245", item: "colete", personId: "p_06", areaId: "a_pan", x: 130, y: 455, lastSeenAt: minutesAgo(25), battery: 4, status: "sem_sinal" },
  { id: "tg_06", tag: "LUV-0388", item: "luva", personId: "p_03", areaId: "a_tegram", x: 400, y: 330, lastSeenAt: minutesAgo(1), battery: 90, status: "ok" },
  { id: "tg_07", tag: "CAP-0533", item: "capacete", personId: "p_10", areaId: "a_liq", x: 870, y: 300, lastSeenAt: minutesAgo(0), battery: 77, status: "ok" },
  { id: "tg_08", tag: "CAP-0311", item: "capacete", personId: "p_04", areaId: "a_tpsl", x: 620, y: 280, lastSeenAt: minutesAgo(3), battery: 45, status: "ok" },
  { id: "tg_09", tag: "OCU-0901", item: "oculos", personId: "p_08", areaId: "a_b106", x: 830, y: 150, lastSeenAt: minutesAgo(1), battery: 83, status: "ok" },
  { id: "tg_10", tag: "CAP-0702", item: "capacete", personId: "p_07", areaId: "a_b99", x: 160, y: 160, lastSeenAt: minutesAgo(2), battery: 60, status: "ok" },
  { id: "tg_11", tag: "MAS-0520", item: "mascara", personId: "p_05", areaId: "a_iqi16", x: 110, y: 300, lastSeenAt: minutesAgo(4), battery: 38, status: "ok" },
];
