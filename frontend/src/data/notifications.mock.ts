import type { NotificationRule, Shift } from "@/types/domain";

export const notificationRulesMock: NotificationRule[] = [
  { id: "nr_1", label: "Área restrita ou horário crítico", trigger: "area_restrita", severity: "critico", recipients: "Gestor da área + agentes próximos", channels: ["painel", "push", "sms"], escalateAfterMin: null },
  { id: "nr_2", label: "Conflito rosto x QR", trigger: "conflito_qr", severity: "atencao", recipients: "Operador do turno", channels: ["painel", "push"], escalateAfterMin: null },
  { id: "nr_3", label: "Fora do horário", trigger: "horario", severity: "atencao", recipients: "Operador do turno", channels: ["painel"], escalateAfterMin: null },
  { id: "nr_4", label: "Sem resposta (1º nível)", trigger: "sem_resposta", severity: "critico", recipients: "Supervisor do turno", channels: ["painel", "push", "sms"], escalateAfterMin: 3 },
  { id: "nr_5", label: "Sem resposta (2º nível)", trigger: "sem_resposta", severity: "critico", recipients: "Plantão da segurança", channels: ["ligacao"], escalateAfterMin: 10 },
  { id: "nr_6", label: "Câmera offline", trigger: "camera_offline", severity: "info", recipients: "Administrador", channels: ["painel"], escalateAfterMin: 60 },
];

export const shiftsMock: Shift[] = [
  { id: "sh_a", name: "Turno A", start: "06:00", end: "14:00", supervisorId: "u_gestor" },
  { id: "sh_b", name: "Turno B", start: "14:00", end: "22:00", supervisorId: "u_gestor" },
  { id: "sh_c", name: "Turno C", start: "22:00", end: "06:00", supervisorId: "u_admin" },
];
