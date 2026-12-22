import { ConfigNav } from "@/components/domain/config-nav";
import { PageHeader, PixelPhrase } from "@/components/ui/typography";

export default function ConfigLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageHeader
        eyebrow="Configurações"
        title={
          <>
            Cadastros do <PixelPhrase>sistema</PixelPhrase>
          </>
        }
        lead={["Usuários, câmeras, cargos e alertas.", "Cada aba aparece conforme o seu perfil."]}
      />
      <ConfigNav />
      {children}
    </>
  );
}
