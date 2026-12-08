import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/typography";

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-3 px-6 text-center">
      <Eyebrow>404</Eyebrow>
      <h1 className="text-3xl font-[450] tracking-[-0.06em]">Página não encontrada</h1>
      <ButtonLink href="/dashboard" arrow="right" className="mt-4">Voltar ao início</ButtonLink>
    </div>
  );
}
