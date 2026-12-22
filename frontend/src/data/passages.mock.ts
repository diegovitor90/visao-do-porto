import type { Passage } from "@/types/domain";
import { minutesAgo } from "./_time";

export const passagesMock: Passage[] = [
  { id: "ps_01", personId: "p_02", areaId: "a_b101", cameraId: "c21", at: minutesAgo(1), result: "ok", similarity: 97, qrCode: "COL-0112" },
  { id: "ps_02", personId: "p_01", areaId: "a_b102", cameraId: "c07", at: minutesAgo(2), result: "alerta", similarity: 94, qrCode: "COL-0457" },
  { id: "ps_03", personId: "p_11", areaId: "a_pan", cameraId: "c01", at: minutesAgo(3), result: "ok", similarity: 96, qrCode: "COL-0350" },
  { id: "ps_04", personId: null, areaId: "a_pan", cameraId: "c01", at: minutesAgo(6), result: "alerta", similarity: 41, qrCode: "COL-0311" },
  { id: "ps_05", personId: "p_05", areaId: "a_b105", cameraId: "c15", at: minutesAgo(6), result: "ok", similarity: 93, qrCode: "COL-0520" },
  { id: "ps_06", personId: "p_06", areaId: "a_b103", cameraId: "c18", at: minutesAgo(9), result: "ok", similarity: 95, qrCode: "COL-0245" },
  { id: "ps_07", personId: "p_10", areaId: "a_iqi16", cameraId: "c14", at: minutesAgo(15), result: "ok", similarity: 92, qrCode: "COL-0533" },
  { id: "ps_08", personId: "p_03", areaId: "a_tpsl", cameraId: "c12", at: minutesAgo(24), result: "alerta", similarity: 95, qrCode: "COL-0388" },
  { id: "ps_09", personId: "p_07", areaId: "a_adm", cameraId: "c30", at: minutesAgo(33), result: "ok", similarity: 98, qrCode: "COL-0907" },
  { id: "ps_10", personId: "p_04", areaId: "a_tegram", cameraId: "c05", at: minutesAgo(48), result: "ok", similarity: 94, qrCode: "COL-0311" },
  { id: "ps_11", personId: "p_12", areaId: "a_adm", cameraId: "c30", at: minutesAgo(70), result: "ok", similarity: 97, qrCode: "COL-0915" },
  { id: "ps_12", personId: "p_01", areaId: "a_tpsl", cameraId: "c12", at: minutesAgo(140), result: "ok", similarity: 96, qrCode: "COL-0457" },
  { id: "ps_13", personId: "p_01", areaId: "a_pan", cameraId: "c01", at: minutesAgo(410), result: "ok", similarity: 95, qrCode: "COL-0457" },
];
