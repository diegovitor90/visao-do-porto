import type { EpiItem, EpiState, RemovalReason, RemovalReport } from "@/types/epi";

export const EPI_LABEL: Record<EpiItem, string> = {
  capacete: "Capacete",
  colete: "Colete refletivo",
  oculos: "Óculos",
  luva: "Luva",
  botina: "Botina",
  protetor_auricular: "Protetor auricular",
  cinto: "Cinto (altura)",
  mascara: "Máscara",
};

export const EPI_ITEMS = Object.keys(EPI_LABEL) as EpiItem[];

export const EPI_STATE_LABEL: Record<EpiState, string> = {
  ok: "Em uso",
  ausente: "Ausente",
  nao_visivel: "Não visível",
  uso_incorreto: "Uso incorreto",
};

/** Explica a diferença que importa para o operador. */
export const EPI_STATE_HINT: Record<EpiState, string> = {
  ok: "Detectado e em uso.",
  ausente: "A câmera vê a região do corpo e o EPI não está lá.",
  nao_visivel: "A região está encoberta ou fora do ângulo. Não prova falta de EPI.",
  uso_incorreto: "Presente, mas usado de forma errada.",
};

export const EPI_STATE_TONE: Record<EpiState, string> = {
  ok: "text-emerald-700 dark:text-emerald-400",
  ausente: "text-rose-700 dark:text-rose-400",
  nao_visivel: "text-amber-700 dark:text-amber-400",
  uso_incorreto: "text-amber-700 dark:text-amber-400",
};

export const REASON_LABEL: Record<RemovalReason, string> = {
  calor: "Calor",
  tamanho: "Tamanho errado",
  danificado: "Danificado",
  atrapalha: "Atrapalha a tarefa",
  sem_treinamento: "Não recebeu treinamento",
  outro: "Outro",
};

export const REPORT_STATUS_LABEL: Record<RemovalReport["status"], string> = {
  registrado: "Registrado",
  encaminhado_sesmt: "Encaminhado ao SESMT",
  resolvido: "Resolvido",
};

export const pct = (x: number, digits = 1) => `${(x * 100).toFixed(digits).replace(".", ",")}%`;
