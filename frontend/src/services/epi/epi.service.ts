import type { EpiIncident, EpiRequirement, EpiTracker, IncidentStatus, PrivacyConfig, RemovalReport } from "@/types/epi";
import { epiIncidentsMock } from "@/data/epi/incidents.mock";
import { epiRequirementsMock } from "@/data/epi/requirements.mock";
import { epiTrackersMock } from "@/data/epi/trackers.mock";
import { removalReportsMock } from "@/data/epi/removal-reports.mock";
import { areasMock } from "@/data/areas.mock";
import { assertCan, type Actor } from "@/lib/auth/guard";
import { mock, mockId } from "../_client";
import { call, isReal } from "../backend";
import { fromItem, hash, pct100, toAreaId, toItem, toSector, toSeverity, toState } from "./mappers";
import { privacyService } from "./vision.service";

const SEV_RANK = { info: 0, atencao: 1, critico: 2 } as const;

/**
 * Modo anônimo (LGPD): sem identidade, a não ser em caso grave E persistente.
 * Vale igual para dado real e de teste (o backend dela já não mostra rosto na interface).
 */
export function applyPrivacy(list: EpiIncident[], p: PrivacyConfig): EpiIncident[] {
  if (!p.anonymousByDefault) return list;
  return list.map((i) => {
    const grave = SEV_RANK[i.severity] >= SEV_RANK[p.identifyWhen.minSeverity];
    const persistente = i.occurrences >= p.identifyWhen.minOccurrences;
    return grave && persistente ? i : { ...i, personId: null, anonymized: true };
  });
}

/* ================= Incidentes (epi_incident) ================= */

interface IncidentOut {
  incident_id: string;
  employee_id: string;
  rule_id: string;
  rule_version: number;
  ppe_type: string;
  reason_code?: string;
  reason: string;
  severity: string;
  status: "OPEN" | "RESOLVED";
  opened_at: string;
  updated_at: string;
  occurrence_count: number;
  source_cameras: string[];
  metadata: Record<string, unknown>;
  review_status: "PENDING" | "CONFIRMED" | "DISMISSED" | "INSUFFICIENT_EVIDENCE";
  reviewed_by?: string | null;
}

function toIncident(o: IncidentOut): EpiIncident {
  const item = toItem(o.ppe_type);
  // O motor dela só abre incidente para ausência ou uso incorreto ("não visível" nunca vira violação).
  const observed = (o.metadata?.observed_status as string | undefined) ?? (o.reason_code === "PPE_IMPROPER" ? "IMPROPER" : "MISSING");
  const area = (o.metadata?.area as string | undefined) ?? (o.metadata?.sector as string | undefined) ?? null;
  const status: IncidentStatus =
    o.status === "RESOLVED" || o.review_status === "DISMISSED" ? "resolvido" : o.review_status === "CONFIRMED" ? "tratamento" : "aberto";
  return {
    id: o.incident_id,
    kind: "epi",
    severity: toSeverity(o.severity),
    status,
    personId: o.employee_id || null,
    anonymized: false,
    areaId: toAreaId(area),
    operation: (o.metadata?.operation as string | undefined) ?? null,
    checks: item ? [{ item, state: toState(observed), confidence: pct100(o.metadata?.confidence as number | undefined) }] : [],
    firstAt: o.opened_at,
    lastAt: o.updated_at,
    occurrences: o.occurrence_count,
    cameraIds: o.source_cameras ?? [],
    trackerNote: null,
    ownerId: o.reviewed_by ?? null,
    requirementId: o.rule_id,
    notes: o.reason ? [{ at: o.opened_at, actorId: "sistema", text: o.reason }] : [],
  };
}

export type IncidentAction = "assumir" | "orientar" | "falso_positivo" | "resolver";

/** O backend dela não fecha incidente à mão (quem fecha é o motor de regras); a ação vira um parecer. */
const REVIEW: Record<IncidentAction, "CONFIRMED" | "DISMISSED"> = {
  assumir: "CONFIRMED",
  orientar: "CONFIRMED",
  resolver: "CONFIRMED",
  falso_positivo: "DISMISSED",
};

export const epiIncidentsService = {
  async list(): Promise<EpiIncident[]> {
    const privacy = await privacyService.get();
    if (isReal("incident")) {
      const [incidents, mismatches] = await Promise.all([
        call<IncidentOut[]>("incident", "/incidents"),
        isReal("tracker") ? trackersService.mismatchIncidents().catch(() => []) : Promise.resolve([]),
      ]);
      return applyPrivacy([...incidents.map(toIncident), ...mismatches], privacy);
    }
    return applyPrivacy(await mock(epiIncidentsMock), privacy);
  },
  async act(id: string, action: IncidentAction, note: string, actor: Actor): Promise<{ status: IncidentStatus }> {
    assertCan(actor, "epi:handle");
    const status: IncidentStatus = action === "assumir" || action === "orientar" ? "tratamento" : "resolvido";
    if (!isReal("incident") || id.startsWith("trk_")) return mock({ status });
    const out = await call<IncidentOut>("incident", `/incidents/${encodeURIComponent(id)}/review`, {
      method: "POST",
      body: JSON.stringify({ decision: REVIEW[action], note: note || action, reviewer: actor.id }),
    });
    return { status: toIncident(out).status };
  },
};

/* ================= Requisitos (epi_rules) ================= */

interface RuleOut {
  rule_id: string;
  name: string;
  version: number;
  active: boolean;
  area: string | null;
  operation: string | null;
  role: string | null;
  severity: string;
  requirements: { ppe_type: string; required: boolean }[];
  description?: string;
}

function toRequirement(r: RuleOut): EpiRequirement {
  return {
    id: r.rule_id,
    areaId: toAreaId(r.area),
    operation: r.operation,
    jobRoleId: r.role,
    items: r.requirements.filter((q) => q.required).map((q) => toItem(q.ppe_type)).filter((x): x is NonNullable<typeof x> => !!x),
    note: r.description || r.name || null,
    version: r.version,
    updatedAt: new Date().toISOString(),
    updatedById: "",
  };
}

export const epiRequirementsService = {
  async list(): Promise<EpiRequirement[]> {
    if (!isReal("rules")) return mock(epiRequirementsMock);
    return (await call<RuleOut[]>("rules", "/rules")).filter((r) => r.active).map(toRequirement);
  },
  async save(input: Omit<EpiRequirement, "id" | "version" | "updatedAt" | "updatedById"> & { id?: string; version?: number }, actor: Actor): Promise<EpiRequirement> {
    assertCan(actor, "epi:rules");
    if (!isReal("rules")) {
      return mock({ ...input, id: input.id ?? mockId("req"), version: (input.version ?? 0) + 1, updatedAt: new Date().toISOString(), updatedById: actor.id });
    }
    // O motor dela usa o SETOR como área. Guardamos o setor e a área do front vai no nome.
    const ruleId = input.id ?? `RULE-${(toSector(input.areaId) ?? "GERAL")}-${Date.now().toString(36).toUpperCase()}`;
    const body = {
      rule_id: ruleId,
      name: input.note ?? `Requisito ${input.areaId}`,
      description: input.note ?? "",
      area: toSector(input.areaId) ?? input.areaId,
      operation: input.operation,
      role: input.jobRoleId,
      requirements: input.items.map((i) => ({ ppe_type: fromItem(i), required: true })),
    };
    const out = await call<RuleOut>("rules", input.id ? `/rules/${encodeURIComponent(input.id)}` : "/rules", {
      method: input.id ? "PUT" : "POST",
      body: JSON.stringify(body),
    });
    return toRequirement(out);
  },
  async remove(id: string, actor: Actor): Promise<void> {
    assertCan(actor, "epi:rules");
    if (!isReal("rules")) return mock(undefined);
    await call<void>("rules", `/rules/${encodeURIComponent(id)}`, { method: "DELETE" });
  },
};

/* ================= Rastreadores (epi_tracker) ================= */

interface TrackerOut {
  tracker_id: string;
  status: string;
  battery_level: number | null;
  last_seen_at: string | null;
  last_area_id: string | null;
}
interface PpeOut {
  ppe_id: string;
  ppe_type: string;
  tracker_id: string | null;
  employee_id: string | null;
}
interface InconsistencyOut {
  type: string;
  employee_id: string;
  area_id: string | null;
  ppe_id: string;
  ppe_area_id: string | null;
  timestamp: string;
}

/** Posição estável dentro do desenho da área (o mapa é esquemático). */
function placeIn(areaId: string, seed: string): { x: number; y: number } {
  const poly = areasMock.find((a) => a.id === areaId)?.polygon;
  if (!poly) return { x: 500, y: 460 };
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  const h = hash(seed);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return { x: x0 + 10 + (h % 1000) / 1000 * Math.max(1, x1 - x0 - 20), y: y0 + 10 + ((h >> 10) % 1000) / 1000 * Math.max(1, y1 - y0 - 20) };
}

export const trackersService = {
  async list(): Promise<EpiTracker[]> {
    const privacy = await privacyService.get();
    let list: EpiTracker[];
    if (isReal("tracker")) {
      const [trackers, ppe, bad] = await Promise.all([
        call<TrackerOut[]>("tracker", "/trackers"),
        call<PpeOut[]>("tracker", "/ppe"),
        call<InconsistencyOut[]>("tracker", "/inconsistencies").catch(() => []),
      ]);
      const badPpe = new Set(bad.map((b) => b.ppe_id));
      list = trackers.map((t) => {
        const asset = ppe.find((p) => p.tracker_id === t.tracker_id);
        const areaId = toAreaId(t.last_area_id) || "a_pan";
        const st = (t.status ?? "").toUpperCase();
        return {
          id: t.tracker_id,
          tag: asset?.ppe_id ?? t.tracker_id,
          item: toItem(asset?.ppe_type ?? "") ?? "colete",
          personId: asset?.employee_id ?? null,
          areaId,
          ...placeIn(areaId, t.tracker_id),
          lastSeenAt: t.last_seen_at ?? new Date(0).toISOString(),
          battery: pct100(t.battery_level),
          status: asset && badPpe.has(asset.ppe_id) ? "divergente" : st === "OFFLINE" || st === "UNKNOWN" ? "sem_sinal" : "ok",
        } satisfies EpiTracker;
      });
    } else {
      list = await mock(epiTrackersMock);
    }
    return privacy.anonymousByDefault ? list.map((t) => ({ ...t, personId: null })) : list;
  },
  /** Divergências câmera x rastreador do Tracker viram ocorrências (tipo "rastreador"). */
  async mismatchIncidents(): Promise<EpiIncident[]> {
    const bad = await call<InconsistencyOut[]>("tracker", "/inconsistencies");
    return bad.map((b, k) => ({
      id: `trk_${k}_${hash(b.ppe_id + b.timestamp)}`,
      kind: "rastreador",
      severity: "atencao",
      status: "aberto",
      personId: b.employee_id,
      anonymized: false,
      areaId: toAreaId(b.area_id),
      operation: null,
      checks: [],
      firstAt: b.timestamp,
      lastAt: b.timestamp,
      occurrences: 1,
      cameraIds: [],
      trackerNote: `O EPI ${b.ppe_id} está em ${b.ppe_area_id ?? "local desconhecido"}, mas a pessoa foi vista em ${b.area_id ?? "outra área"}.`,
      ownerId: null,
      requirementId: null,
      notes: [],
    }));
  },
};

/* ================= Motivos de retirada (NR-6) ================= */
/* O backend dela ainda não tem esse registro: fica nos dados de teste até existir. */

export const removalReportsService = {
  async list(): Promise<RemovalReport[]> {
    const privacy = await privacyService.get();
    const list = await mock(removalReportsMock);
    return privacy.anonymousByDefault ? list.map((r) => ({ ...r, personId: r.anonymous ? null : r.personId })) : list;
  },
  async create(input: Omit<RemovalReport, "id" | "at" | "status" | "actorId">, actor: Actor): Promise<RemovalReport> {
    assertCan(actor, "epi:reason");
    return mock({
      ...input,
      personId: input.anonymous ? null : input.personId,
      id: mockId("mr"),
      at: new Date().toISOString(),
      status: "registrado",
      actorId: input.anonymous ? null : actor.id,
    });
  },
  async forward(id: string, actor: Actor): Promise<{ status: RemovalReport["status"] }> {
    assertCan(actor, "epi:handle");
    return mock({ status: "encaminhado_sesmt" as const });
  },
};
