import type { AuditEvent } from "@/types/domain";
import { minutesAgo } from "./_time";

export const auditMock: AuditEvent[] = [
  { id: "ev_900", at: minutesAgo(1), actorId: null, category: "acesso", action: "Passagem autorizada", targetLabel: "Ana Ribeiro", details: "Berço 101, Câm 21, similaridade 97%", personId: "p_02", areaId: "a_b101" },
  { id: "ev_899", at: minutesAgo(2), actorId: null, category: "alerta", action: "Alerta crítico gerado", targetLabel: "João Silva", details: "Área restrita Berço 102, Câm 07", personId: "p_01", areaId: "a_b102" },
  { id: "ev_898", at: minutesAgo(4), actorId: "u_agente", category: "solicitacao", action: "Solicitação criada", targetLabel: "João Silva", details: "Berço 102, próximas 2h", personId: "p_01", areaId: "a_b102" },
  { id: "ev_897", at: minutesAgo(5), actorId: "u_operador", category: "alerta", action: "Assumiu alerta", targetLabel: "al_1041", details: "Conflito rosto x QR na Portaria Norte", personId: null, areaId: "a_pan" },
  { id: "ev_896", at: minutesAgo(6), actorId: null, category: "alerta", action: "Conflito rosto x QR", targetLabel: "COL-0311", details: "Similaridade 41% com o dono do colete", personId: "p_04", areaId: "a_pan" },
  { id: "ev_895", at: minutesAgo(20), actorId: "u_operador", category: "alerta", action: "Nota adicionada", targetLabel: "al_1039", details: "Contato com supervisor do pátio", personId: "p_03", areaId: "a_tpsl" },
  { id: "ev_894", at: minutesAgo(24), actorId: null, category: "alerta", action: "Acesso fora do horário", targetLabel: "Luís Martins", details: "TPSL às 14h12", personId: "p_03", areaId: "a_tpsl" },
  { id: "ev_893", at: minutesAgo(120), actorId: "u_gestor", category: "regra", action: "Regra publicada", targetLabel: "Carla Souza", details: "Granéis líquidos 13h às 20h (temporária)", personId: "p_05", areaId: "a_liq" },
  { id: "ev_892", at: minutesAgo(170), actorId: "u_gestor", category: "alerta", action: "Alerta resolvido", targetLabel: "al_1030", details: "Ordem de serviço emergencial confirmada", personId: "p_10", areaId: "a_liq" },
  { id: "ev_891", at: minutesAgo(300), actorId: "u_gestor", category: "solicitacao", action: "Solicitação aprovada", targetLabel: "Ana Ribeiro", details: "IQI16, validade 1 dia", personId: "p_02", areaId: "a_iqi16" },
  { id: "ev_890", at: minutesAgo(480), actorId: "u_admin", category: "cadastro", action: "Pessoa cadastrada", targetLabel: "Marta Albuquerque", details: "Visitante, validade 1 dia", personId: "p_08", areaId: null },
  { id: "ev_889", at: minutesAgo(500), actorId: "u_operador", category: "sessao", action: "Login", targetLabel: "Ana Paula Reis", details: "2FA confirmado", personId: null, areaId: null },
];
