import type { AlertStatus, AlertType, AuditCategory, PersonType, RequestStatus } from "@/types/domain";

export const ALERT_TYPE_LABEL: Record<AlertType, string> = {
  area_restrita: "Área restrita",
  conflito_qr: "Rosto x QR",
  horario: "Fora do horário",
  camera_offline: "Câmera offline",
};

export const ALERT_STATUS_LABEL: Record<AlertStatus, string> = {
  aberto: "Aberto",
  tratamento: "Em tratamento",
  resolvido: "Resolvido",
};

export const PERSON_TYPE_LABEL: Record<PersonType, string> = {
  funcionario: "Funcionário",
  terceiro: "Terceiro",
  visitante: "Visitante",
};

export const REQUEST_STATUS_LABEL: Record<RequestStatus, string> = {
  pendente: "Pendentes",
  aprovada: "Aprovadas",
  negada: "Negadas",
};

export const AUDIT_CATEGORY_LABEL: Record<AuditCategory, string> = {
  acesso: "Acesso",
  alerta: "Alerta",
  regra: "Regra",
  cadastro: "Cadastro",
  sessao: "Sessão",
  solicitacao: "Solicitação",
};
