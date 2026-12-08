/**
 * Marca VLI (arquivos em public/brand, gerados de vli-logo-original.svg).
 * - vli-logo.svg: logo positiva (azul #0e74ba + laranja #ef7a1d), fundo claro
 * - vli-logo-dark.svg: letras brancas, ponto laranja, fundo escuro
 * - vli-badge.svg/png: selo quadrado (favicon e animação do login)
 */
export const BRAND_BADGE = "/brand/vli-badge.svg";
export const BRAND_LOGO = "/brand/vli-logo.svg";
export const BRAND_LOGO_DARK = "/brand/vli-logo-dark.svg";
export const BRAND_NAME = "VLI";
const LOGO_RATIO = 79 / 42;

/** Nome do sistema. */
export const APP_NAME = "Visão do Porto";

export function Logo({ size = 26 }: { size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={BRAND_BADGE} width={size} height={size} alt="" aria-hidden className="shrink-0 rounded-md" />;
}

/** Logo VLI + nome do sistema. `product` mostra um selo opcional (ex.: "campo" no app mobile). */
export function Wordmark({ height = 26, product }: { height?: number; product?: string }) {
  const w = Math.round(height * LOGO_RATIO);
  return (
    <span className="flex items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={BRAND_LOGO} height={height} width={w} alt={BRAND_NAME} className="shrink-0 dark:hidden" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={BRAND_LOGO_DARK} height={height} width={w} alt={BRAND_NAME} className="hidden shrink-0 dark:block" />
      <span aria-hidden className="h-[0.9em] w-px bg-border" style={{ fontSize: height }} />
      <span className="text-[13px] leading-tight font-medium tracking-[-0.02em] whitespace-nowrap">{APP_NAME}</span>
      {product && (
        <span className="font-pixel rounded-md border border-border px-1.5 py-0.5 text-[10px] leading-none tracking-wider text-brand-orange-ink dark:text-brand-orange uppercase">{product}</span>
      )}
    </span>
  );
}
