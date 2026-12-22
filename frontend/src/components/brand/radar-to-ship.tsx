import { BRAND_BADGE } from "@/components/shell/logo";

/** Blips do radar: ângulo em graus (horário, a partir do topo) e distância do centro (0 a 1). */
const BLIPS = [
  { a: 32, r: 0.7 },
  { a: 118, r: 0.42 },
  { a: 168, r: 0.78 },
  { a: 236, r: 0.55 },
  { a: 305, r: 0.33 },
];
const SWEEP_SECONDS = 3;

/**
 * Radar que varre a área, trava num alvo (o ponto laranja) e revela a marca VLI.
 * Animação só com CSS (globals.css, classes .rts-*). Com "reduzir movimento", mostra a marca parada.
 */
export function RadarToShip({ size = 300 }: { size?: number }) {
  return (
    <div className="rts" style={{ width: size, height: size }} role="img" aria-label="Radar varrendo o porto e revelando a marca VLI">
      <div className="rts-frame">
        <div className="rts-radar">
          <div className="rts-grid" />
          <div className="rts-sweep" />
          {BLIPS.map((b) => {
            const rad = (b.a * Math.PI) / 180;
            return (
              <span
                key={b.a}
                className="rts-blip"
                style={{
                  left: `${50 + b.r * 50 * Math.sin(rad)}%`,
                  top: `${50 - b.r * 50 * Math.cos(rad)}%`,
                  animationDelay: `${(b.a / 360) * SWEEP_SECONDS}s`,
                }}
              />
            );
          })}
          <span className="rts-target" />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={BRAND_BADGE} alt="" className="rts-logo" draggable={false} />
        <span className="rts-sheen" aria-hidden />
      </div>
      <div className="rts-brackets" aria-hidden>
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="rts-caption font-mono text-[10px] tracking-[0.2em] uppercase" aria-hidden>
        <span className="text-brand-blue dark:text-brand-sky/80">Varredura ativa</span>
        <span className="text-brand-orange-ink dark:text-brand-orange">Alvo travado · 0,8 nm</span>
        <span className="text-foreground/80">Porto do Itaqui</span>
      </div>
    </div>
  );
}
