import type { Training } from "@/types/domain";

/** Capacitações de exemplo (FICTÍCIO). Códigos no padrão do Spring: [A-Z0-9_-]. */
export const trainingsMock: Training[] = [
  { id: "t1", personId: "p_01", code: "NR-29", name: "Segurança no trabalho portuário", doneOn: "2025-03-10", validUntil: "2027-03-10", verified: true, source: "Certificado SESMT", verifiedBy: "Paulo Mendes" },
  { id: "t2", personId: "p_01", code: "NR-35", name: "Trabalho em altura", doneOn: "2024-11-02", validUntil: "2026-11-02", verified: true, source: "Certificado SESMT", verifiedBy: "Paulo Mendes" },
  { id: "t3", personId: "p_02", code: "NR-11", name: "Operação de equipamentos de movimentação", doneOn: "2025-06-20", validUntil: "2027-06-20", verified: true, source: "Escola de operadores", verifiedBy: "Paulo Mendes" },
  { id: "t4", personId: "p_06", code: "NR-35", name: "Trabalho em altura", doneOn: "2026-01-15", validUntil: "2028-01-15", verified: false, source: "Declaração da empresa", verifiedBy: null },
  { id: "t5", personId: "p_10", code: "NR-20", name: "Inflamáveis e combustíveis", doneOn: "2025-02-01", validUntil: "2026-08-01", verified: true, source: "Certificado Transpetro", verifiedBy: "Rita Carvalho" },
];
