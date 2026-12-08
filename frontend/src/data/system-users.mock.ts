import type { SystemUser } from "@/types/domain";

/** Usuários do sistema (operadores da central). Senhas ficam em credentials.mock.ts, só no servidor. */

export const systemUsersMock: SystemUser[] = [
  { id: "u_super", name: "Rita Carvalho", matricula: "SA0001", email: "rita.carvalho@itaqui.demo", role: "superadmin", scope: "Todas as áreas", mfa: true, status: "ativo" },
  { id: "u_admin", name: "Bruno Teles", matricula: "AD0001", email: "bruno.teles@itaqui.demo", role: "admin", scope: "Todas as áreas", mfa: true, status: "ativo" },
  { id: "u_gestor", name: "Paulo Mendes", matricula: "GS0001", email: "paulo.mendes@itaqui.demo", role: "gestor", scope: "Berços 99 a 108, terminais e granéis líquidos", mfa: true, status: "ativo" },
  { id: "u_operador", name: "Ana Paula Reis", matricula: "OP0001", email: "ana.reis@itaqui.demo", role: "operador", scope: "Todas (turno A)", mfa: true, status: "ativo" },
  { id: "u_agente", name: "Carlos Pinho", matricula: "AG0001", email: "carlos.pinho@itaqui.demo", role: "agente", scope: "Terminais e berços", mfa: true, status: "ativo" },
];
