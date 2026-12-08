import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { mono, pixel, sans } from "./fonts";
import { Grain } from "@/components/shell/grain";

export const metadata: Metadata = {
  title: { default: "Visão do Porto", template: "%s · Visão do Porto" },
  description: "Visão do Porto: controle de acesso e segurança por visão computacional para a VLI no Porto do Itaqui.",
  robots: { index: false, follow: false }, // sistema interno: fora dos buscadores
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  colorScheme: "light dark",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Tema salvo pelo botão sol/lua. Padrão: claro.
  const theme = (await cookies()).get("ita_theme")?.value === "dark" ? "dark" : "light";
  return (
    <html lang="pt-BR" className={`${theme === "dark" ? "dark " : ""}theme-itaqui ${sans.variable} ${mono.variable} ${pixel.variable}`}>
      <body className="min-h-svh bg-canvas text-foreground antialiased">
        <Grain />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
