/**
 * Tipos de domínio. São o "contrato" entre front e API.
 * Ao migrar para dados reais, a API deve devolver exatamente estes formatos
 * (ou um adaptador em src/services converte).
 * Datas: string ISO 8601 (ex.: 2026-10-28T17:32:00.000Z), exibidas em America/Sao_Paulo.
 */

export type Role = "superadmin" | "admin" | "gestor" | "operador" | "agente" | "funcionario";

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = domingo

export type AreaLevel = "livre" | "controlado" | "restrito";

export interface Area {
  id: string;
  code: string;
  name: string;
  level: AreaLevel;
  capacity: number;
  occupancy: number;
  parentId: string | null;
  responsibleIds: string[]; // SystemUser.id
  cameraIds: string[];
  /** Polígono no mapa do porto (viewBox 0 0 1000 560). */
  polygon: [number, number][];
  /** Dados públicos da instalação (perfil de carga, operador, números). Opcional. */
  info?: AreaInfo;
}

export interface AreaInfo {
  /** Perfil de carga / uso oficial. */
  profile: string;
  /** Empresa arrendatária ou operadora, quando pública. */
  operator?: string;
  /** Fatos com número, cada um curto. */
  facts?: string[];
  /** De onde veio a informação. */
  sources: { label: string; url: string }[];
}

export type CameraStatus = "online" | "offline";

export interface Camera {
  id: string;
  code: string; // "Câm 07"
  name: string;
  areaId: string;
  direction: "entrada" | "saida";
  status: CameraStatus;
  fps: number;
  /** Nunca exibir completo na UI: em produção contém credenciais. */
  streamUrl: string;
  qrReaderId: string | null;
  /** Limiar de similaridade facial (0 a 100). */
  threshold: number;
}

export interface JobRole {
  id: string;
  name: string;
  defaultAreaIds: string[];
  defaultStart: string; // "06:00"
  defaultEnd: string; // "14:00"
  days: Weekday[];
  headcount: number;
}

export type PersonType = "funcionario" | "terceiro" | "visitante";

export interface Person {
  id: string;
  name: string;
  /** Dado sensível (LGPD). Exibir mascarado por padrão. */
  cpf: string;
  matricula: string;
  company: string;
  type: PersonType;
  jobRoleId: string;
  qrCode: string;
  status: "ativo" | "bloqueado";
  validUntil: string;
  /** Matiz do avatar gerado (sem foto real no mock). */
  hue: number;
  lastPassageAt: string | null;
  /** Área do setor de lotação (vem do Spring: "setor"). */
  homeAreaId?: string;
}

/** Capacitação/treinamento (Spring: /trabalhadores/{id}/capacitacoes). */
export interface Training {
  id: string;
  personId: string;
  code: string;
  name: string;
  doneOn: string;
  validUntil: string;
  verified: boolean;
  source: string;
  verifiedBy: string | null;
}

export type RuleTargetType = "cargo" | "pessoa";

export interface AccessRule {
  id: string;
  targetType: RuleTargetType;
  targetId: string;
  areaIds: string[];
  start: string;
  end: string;
  days: Weekday[];
  validFrom: string;
  validTo: string | null;
  temporary: boolean;
  version: number;
  publishedById: string;
  publishedAt: string;
}

export interface Passage {
  id: string;
  personId: string | null; // null = rosto não identificado
  areaId: string;
  cameraId: string;
  at: string;
  result: "ok" | "alerta";
  similarity: number | null;
  qrCode: string | null;
}

export type AlertType = "area_restrita" | "conflito_qr" | "horario" | "camera_offline";
export type Severity = "critico" | "atencao" | "info";
export type AlertStatus = "aberto" | "tratamento" | "resolvido";

export interface AlertNote {
  at: string;
  actorId: string;
  text: string;
}

export interface Alert {
  id: string;
  type: AlertType;
  severity: Severity;
  status: AlertStatus;
  personId: string | null;
  qrCode: string | null;
  /** Dono do QR lido (pode divergir do rosto). */
  qrOwnerId: string | null;
  areaId: string;
  cameraId: string;
  at: string;
  similarity: number | null;
  ruleSummary: string;
  allowedSummary: string | null;
  ownerId: string | null; // SystemUser.id
  slaMinutes: number;
  notes: AlertNote[];
}

export type RequestStatus = "pendente" | "aprovada" | "negada";

export interface AccessRequest {
  id: string;
  personId: string;
  areaId: string;
  from: string;
  to: string;
  reason: string;
  requestedById: string;
  createdAt: string;
  status: RequestStatus;
  decidedById: string | null;
  decisionNote: string | null;
}

export type AuditCategory = "acesso" | "alerta" | "regra" | "cadastro" | "sessao" | "solicitacao";

export interface AuditEvent {
  id: string;
  at: string;
  actorId: string | null; // null = sistema
  category: AuditCategory;
  action: string;
  targetLabel: string;
  details: string;
  personId: string | null;
  areaId: string | null;
}

export interface SystemUser {
  id: string;
  name: string;
  matricula: string;
  email: string;
  role: Role;
  scope: string;
  mfa: boolean;
  status: "ativo" | "suspenso";
}

export type Channel = "painel" | "push" | "sms" | "ligacao";

export interface NotificationRule {
  id: string;
  label: string;
  trigger: AlertType | "sem_resposta";
  severity: Severity;
  recipients: string;
  channels: Channel[];
  escalateAfterMin: number | null;
}

export interface Shift {
  id: string;
  name: string;
  start: string;
  end: string;
  supervisorId: string;
}
