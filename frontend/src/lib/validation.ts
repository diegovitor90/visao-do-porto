import { z } from "zod";

/** Schemas de validação. Mesmas regras devem existir no backend. */

const text = (max: number) => z.string().trim().max(max, `Máximo de ${max} caracteres`);
const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Horário inválido (HH:MM)");

export const loginSchema = z.object({
  // Matrícula do demo (AA0000) ou usuário do login real (epi_auth).
  matricula: z.string().trim().regex(/^[A-Za-z0-9._-]{3,40}$/, "Use sua matrícula ou usuário"),
  password: z.string().min(8, "Senha com no mínimo 8 caracteres").max(128),
});

export const codeSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "Código de 6 dígitos"),
});

export const noteSchema = z.object({
  text: text(500).min(3, "Escreva pelo menos 3 caracteres"),
});

function validCpf(cpf: string): boolean {
  const d = cpf.replace(/\D/g, "");
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
  const calc = (len: number) => {
    let sum = 0;
    for (let i = 0; i < len; i++) sum += Number(d[i]) * (len + 1 - i);
    const r = (sum * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return calc(9) === Number(d[9]) && calc(10) === Number(d[10]);
}

export const personDataSchema = z.object({
  name: text(120).min(5, "Informe o nome completo").regex(/^[\p{L} .'-]+$/u, "Use apenas letras"),
  cpf: z.string().refine(validCpf, "CPF inválido"),
  matricula: z.string().trim().toUpperCase().regex(/^[A-Z]{2}\d{4}$/, "Formato AA0000"),
  company: text(80).min(2, "Informe a empresa"),
  type: z.enum(["funcionario", "terceiro", "visitante"]),
  validUntil: z.string().min(1, "Informe a validade"),
});

export const personQrSchema = z.object({
  qrCode: z.string().trim().toUpperCase().regex(/^(COL|VIS)-\d{4}$/, "Formato COL-0000 ou VIS-0000"),
});

export const personRoleSchema = z.object({
  jobRoleId: z.string().min(1, "Escolha um cargo"),
});

export const areaSchema = z.object({
  name: text(60).min(3, "Nome muito curto"),
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{2,8}$/, "2 a 8 letras, números ou hífen"),
  level: z.enum(["livre", "controlado", "restrito"]),
  capacity: z.coerce.number().int().min(1).max(5000),
  points: z.array(z.tuple([z.number(), z.number()])).min(3, "Desenhe pelo menos 3 pontos no mapa"),
});

export const cameraSchema = z.object({
  name: text(60).min(3, "Nome muito curto"),
  areaId: z.string().min(1, "Escolha a área"),
  direction: z.enum(["entrada", "saida"]),
  streamUrl: z
    .string()
    .trim()
    .regex(/^rtsps?:\/\/[A-Za-z0-9.-]+(:\d{2,5})?\/[\w\-./]*$/, "Use rtsp:// ou rtsps:// sem usuário e senha na URL"),
  qrReaderId: z.string().trim().max(40).optional(),
  threshold: z.coerce.number().int().min(70).max(99),
});

export const ruleSchema = z
  .object({
    targetType: z.enum(["cargo", "pessoa"]),
    targetId: z.string().min(1, "Escolha o alvo"),
    areaIds: z.array(z.string()).min(1, "Escolha ao menos uma área"),
    start: hhmm,
    end: hhmm,
    days: z.array(z.number().int().min(0).max(6)).min(1, "Escolha ao menos um dia"),
    temporary: z.boolean(),
    validTo: z.string().optional(),
  })
  .refine((v) => v.start < v.end, { message: "Início deve ser antes do fim", path: ["end"] })
  .refine((v) => !v.temporary || !!v.validTo, { message: "Regra temporária precisa de validade", path: ["validTo"] });

export const decisionSchema = z.discriminatedUnion("decision", [
  z.object({ decision: z.literal("aprovar"), until: z.string().min(1, "Defina o prazo") }),
  z.object({ decision: z.literal("negar"), reason: text(300).min(5, "Explique o motivo") }),
]);

export const mobileRequestSchema = z
  .object({
    personId: z.string().min(1, "Escolha a pessoa"),
    areaId: z.string().min(1, "Escolha a área"),
    start: hhmm,
    end: hhmm,
    reason: text(300).min(5, "Explique o motivo"),
  })
  .refine((v) => v.start < v.end, { message: "Início deve ser antes do fim", path: ["end"] });

export const inviteSchema = z.object({
  name: text(80).min(5, "Nome completo"),
  email: z.string().trim().toLowerCase().email("E-mail inválido").max(120),
  matricula: z.string().trim().toUpperCase().regex(/^[A-Z]{2}\d{4}$/, "Formato AA0000"),
  role: z.enum(["superadmin", "admin", "gestor", "operador", "agente"]),
  scope: text(120).min(3, "Defina o escopo"),
});

export type FieldErrors = Record<string, string>;

/** Converte erros do zod em { campo: mensagem }. */
export function fieldErrors(err: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of err.issues) {
    const key = issue.path.join(".") || "_";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

/* ===== EPI Vision ===== */
const epiItem = z.enum(["capacete", "colete", "oculos", "luva", "botina", "protetor_auricular", "cinto", "mascara"]);

export const removalReportSchema = z.object({
  item: epiItem,
  reason: z.enum(["calor", "tamanho", "danificado", "atrapalha", "sem_treinamento", "outro"]),
  note: text(300).optional(),
  anonymous: z.boolean(),
  personId: z.string().max(40).nullable(),
}).refine((d) => d.reason !== "outro" || (d.note ?? "").length >= 3, { path: ["note"], message: "Descreva o motivo" })
  .refine((d) => d.anonymous || !!d.personId, { path: ["personId"], message: "Escolha a pessoa ou marque como anônimo" });

export const epiRequirementSchema = z.object({
  areaId: z.string().min(1, "Escolha a área"),
  operation: text(60).nullable(),
  jobRoleId: z.string().nullable(),
  items: z.array(epiItem).min(1, "Marque pelo menos um EPI"),
  note: text(200).nullable(),
});

const pct100 = z.number().int().min(0).max(100);
export const visionThresholdsSchema = z.object({
  identityAuto: pct100,
  identityReview: pct100,
  epiPresent: pct100,
  occlusionNotVisible: pct100,
}).refine((t) => t.identityReview < t.identityAuto, { path: ["identityReview"], message: "Tem que ser menor que o limiar automático" });

export const privacySchema = z.object({
  anonymousByDefault: z.boolean(),
  identifyWhen: z.object({
    minSeverity: z.enum(["critico", "atencao"]),
    minOccurrences: z.number().int().min(1).max(50),
    windowMin: z.number().int().min(5).max(1440),
  }),
  blurFacesInEvidence: z.boolean(),
  retentionDays: z.number().int().min(7).max(365),
});
