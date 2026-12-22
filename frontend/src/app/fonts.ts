import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Silkscreen } from "next/font/google";

/**
 * Fontes do sistema (skill cult-style-ui).
 * - Geist Sans: leitura
 * - Geist Mono: metadados técnicos
 * - Pixel: rótulos, eyebrows e a "pixel phrase" dos títulos.
 *
 * A skill pede Geist Pixel Square. Enquanto ela não estiver instalada,
 * usamos Silkscreen (Google Fonts, OFL), self-hosted no build.
 * Para trocar: coloque GeistPixel-Square.woff2 em src/app/fonts/ e use:
 *   import localFont from "next/font/local";
 *   export const pixel = localFont({ src: "./fonts/GeistPixel-Square.woff2", variable: "--font-pixel-face" });
 */
export const pixel = Silkscreen({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-pixel-face",
  display: "swap",
});

export const sans = GeistSans;
export const mono = GeistMono;
