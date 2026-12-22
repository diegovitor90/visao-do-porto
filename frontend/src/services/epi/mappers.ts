/**
 * Tradução entre o vocabulário do backend dela (inglês/MAIÚSCULAS, setores) e o do front.
 * Fica tudo aqui para que, se o contrato mudar, só este arquivo mude.
 */
import type { EpiItem, EpiState } from "@/types/epi";

// ---------- EPI ----------
const TO_ITEM: Record<string, EpiItem> = {
  helmet: "capacete", hardhat: "capacete", capacete: "capacete",
  vest: "colete", colete: "colete",
  goggles: "oculos", glasses: "oculos", oculos: "oculos",
  gloves: "luva", glove: "luva", luva: "luva",
  boots: "botina", boot: "botina", botina: "botina",
  hearing_protection: "protetor_auricular", ear_protection: "protetor_auricular",
  harness: "cinto", cinto: "cinto",
  mask: "mascara", mascara: "mascara",
};
const FROM_ITEM: Record<EpiItem, string> = {
  capacete: "helmet", colete: "vest", oculos: "goggles", luva: "gloves", botina: "boots",
  protetor_auricular: "hearing_protection", cinto: "harness", mascara: "mask",
};
export const toItem = (ppe: string): EpiItem | null => TO_ITEM[(ppe ?? "").toLowerCase()] ?? null;
export const fromItem = (i: EpiItem): string => FROM_ITEM[i];

/** "Não observável ≠ violação": tudo que não é ausência confirmada vira "não visível". */
export function toState(observed: string | null | undefined): EpiState {
  switch ((observed ?? "").toUpperCase()) {
    case "MISSING":
    case "ABSENT":
      return "ausente";
    case "IMPROPER":
    case "INCORRECT":
      return "uso_incorreto";
    case "PRESENT":
    case "COMPLIANT":
    case "OK":
      return "ok";
    default:
      return "nao_visivel";
  }
}

export function toSeverity(s: string | null | undefined): "critico" | "atencao" | "info" {
  const v = (s ?? "").toUpperCase();
  if (v === "CRITICAL" || v === "HIGH") return "critico";
  if (v === "MEDIUM") return "atencao";
  return "info";
}

// ---------- Setores (dela) x Áreas (front) ----------
export const SECTORS: Record<string, string> = {
  GRANEIS_SOLIDOS: "Granéis sólidos",
  GRANEIS_LIQUIDOS: "Granéis líquidos",
  CARGA_GERAL_CELULOSE: "Carga geral e celulose",
  PIER_BORDO: "Píer e bordo",
  MANUTENCAO_ENGENHARIA: "Manutenção e engenharia",
  GUARDA_PORTUARIA: "Guarda portuária",
  // Códigos que ainda aparecem nos dados de demonstração dela (fora da lista oficial de setores).
  PATIO_CARGA: "Pátio de carga",
};

/** Cada área do front pertence a um setor do backend (mesmos códigos do Spring e do Tracker). */
export const AREA_SECTOR: Record<string, string> = {
  a_b98: "MANUTENCAO_ENGENHARIA",
  a_b99: "CARGA_GERAL_CELULOSE",
  a_b100: "GRANEIS_SOLIDOS",
  a_b101: "GRANEIS_SOLIDOS",
  a_b102: "GRANEIS_LIQUIDOS",
  a_b103: "GRANEIS_SOLIDOS",
  a_b104: "GRANEIS_LIQUIDOS",
  a_b105: "GRANEIS_SOLIDOS",
  a_b106: "GRANEIS_LIQUIDOS",
  a_b108: "GRANEIS_LIQUIDOS",
  a_tegram: "GRANEIS_SOLIDOS",
  a_tpsl: "GRANEIS_SOLIDOS",
  a_iqi16: "GRANEIS_SOLIDOS",
  a_liq: "GRANEIS_LIQUIDOS",
  a_pan: "GUARDA_PORTUARIA",
  a_pas: "GUARDA_PORTUARIA",
  a_adm: "GUARDA_PORTUARIA",
};

/** Área "principal" de cada setor, usada quando o backend só informa o setor. */
const SECTOR_HOME: Record<string, string> = {
  GRANEIS_SOLIDOS: "a_tegram",
  GRANEIS_LIQUIDOS: "a_liq",
  CARGA_GERAL_CELULOSE: "a_b99",
  PIER_BORDO: "a_b101",
  MANUTENCAO_ENGENHARIA: "a_b98",
  GUARDA_PORTUARIA: "a_pan",
  PATIO_CARGA: "a_tegram",
};

/** Aceita id de área do front, código de setor ou nada. */
export function toAreaId(v: string | null | undefined): string {
  if (!v) return "";
  if (AREA_SECTOR[v]) return v;
  return SECTOR_HOME[v.toUpperCase()] ?? v;
}
export function toSector(areaId: string): string | null {
  return AREA_SECTOR[areaId] ?? (SECTORS[areaId] ? areaId : null);
}
/** Nome para exibir quando o id não é uma área do front (ex.: um setor). */
export function placeLabel(id: string, areaName?: string): string {
  if (!id) return "Todas as áreas";
  return areaName ?? SECTORS[id] ?? id;
}

/** Número estável a partir de um texto (posição no mapa, cor do avatar). */
export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** 0..1 → 0..100; já em 0..100 fica igual. */
export const pct100 = (v: number | null | undefined) => (v == null ? 0 : v <= 1 ? Math.round(v * 100) : Math.round(v));
