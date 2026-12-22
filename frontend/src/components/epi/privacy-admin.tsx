"use client";

import { useState } from "react";
import { EyeOff, ShieldCheck } from "lucide-react";
import type { PrivacyConfig } from "@/types/epi";
import { privacyService } from "@/services/epi/vision.service";
import { useSession } from "@/components/shell/session-provider";
import { FacePlaceholder } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, FormMessage, Input, Select } from "@/components/ui/form";
import { Card, Tray } from "@/components/ui/surface";
import { MicroLabel } from "@/components/ui/typography";
import { fieldErrors, privacySchema } from "@/lib/validation";

/** Item 9: modo anônimo por padrão (LGPD e aceitação dos trabalhadores). SUPERADMIN. */
export function PrivacyAdmin({ initial }: { initial: PrivacyConfig }) {
  const { actor } = useSession();
  const [cfg, setCfg] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const w = cfg.identifyWhen;

  async function save() {
    const parsed = privacySchema.safeParse(cfg);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setBusy(true);
    try {
      await privacyService.save(parsed.data, actor);
      setMsg("Política de privacidade salva e registrada na auditoria.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
      <Tray>
        <Card className="gap-6 p-6">
          <div className="flex items-start gap-3">
            <EyeOff className="mt-0.5 size-5 text-primary" />
            <div className="flex-1">
              <Checkbox label={<span className="text-[15px] font-medium">Monitorar sem identificar (padrão)</span>} checked={cfg.anonymousByDefault} onChange={(e) => setCfg({ ...cfg, anonymousByDefault: e.target.checked })} />
              <p className="mt-1 ml-6 text-[13px] text-muted-foreground">A conformidade é medida por área e horário. Nomes não aparecem nas telas de EPI, mapa de rastreadores nem relatórios.</p>
            </div>
          </div>

          <fieldset disabled={!cfg.anonymousByDefault} className="flex flex-col gap-3 rounded-2xl bg-background p-4 shadow-soft-sm disabled:opacity-50">
            <legend className="px-1 text-[13px] font-medium">Identificar só quando o caso for grave e persistente</legend>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Severidade mínima" htmlFor="pv-sev">
                <Select id="pv-sev" value={w.minSeverity} onChange={(e) => setCfg({ ...cfg, identifyWhen: { ...w, minSeverity: e.target.value as PrivacyConfig["identifyWhen"]["minSeverity"] } })}>
                  <option value="critico">Crítico</option>
                  <option value="atencao">Atenção ou mais</option>
                </Select>
              </Field>
              <Field label="Repetições" htmlFor="pv-occ" hint="Na mesma ocorrência" error={errors["identifyWhen.minOccurrences"]}>
                <Input id="pv-occ" type="number" min={1} max={50} value={w.minOccurrences} onChange={(e) => setCfg({ ...cfg, identifyWhen: { ...w, minOccurrences: Number(e.target.value) } })} />
              </Field>
              <Field label="Dentro de (min)" htmlFor="pv-win" error={errors["identifyWhen.windowMin"]}>
                <Input id="pv-win" type="number" min={5} max={1440} value={w.windowMin} onChange={(e) => setCfg({ ...cfg, identifyWhen: { ...w, windowMin: Number(e.target.value) } })} />
              </Field>
            </div>
          </fieldset>

          <Checkbox label="Borrar rostos nas evidências (fotos dos incidentes)" checked={cfg.blurFacesInEvidence} onChange={(e) => setCfg({ ...cfg, blurFacesInEvidence: e.target.checked })} />

          <Field label="Guardar evidências por (dias)" htmlFor="pv-ret" hint="Depois disso as imagens são apagadas" error={errors.retentionDays} className="max-w-xs">
            <Input id="pv-ret" type="number" min={7} max={365} value={cfg.retentionDays} onChange={(e) => setCfg({ ...cfg, retentionDays: Number(e.target.value) })} />
          </Field>

          {msg && <FormMessage tone="ok">{msg}</FormMessage>}
          <Button className="self-start" disabled={busy} onClick={save}>{busy ? "Salvando…" : "Salvar política"}</Button>
        </Card>
      </Tray>

      <div className="flex flex-col gap-3 self-start">
        <Tray>
          <Card className="p-4">
            <MicroLabel>Prévia da evidência</MicroLabel>
            <FacePlaceholder className="mt-3" name={cfg.anonymousByDefault ? "Anônimo" : "João Silva"} hue={210} label="Berço 102 · Câm 07" blurred={cfg.blurFacesInEvidence} />
          </Card>
        </Tray>
        <Tray>
          <Card className="p-4">
            <div className="flex items-center gap-2"><ShieldCheck className="size-4 text-primary" /><MicroLabel>Por quê</MicroLabel></div>
            <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-4 text-[13px] text-muted-foreground">
              <li>LGPD: biometria é dado sensível; usar o mínimo necessário.</li>
              <li>Foco em corrigir o ambiente (área, horário, EPI), não em punir pessoas.</li>
              <li>Aumenta a aceitação dos trabalhadores e a qualidade dos dados.</li>
            </ul>
          </Card>
        </Tray>
      </div>
    </div>
  );
}
