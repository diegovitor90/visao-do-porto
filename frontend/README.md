# Visão do Porto · front-end (VLI · Porto do Itaqui)

Controle de acesso por visão computacional do Porto do Itaqui.
Rosto + QR do colete em cada passagem, regras por pessoa, cargo, área e horário, e alerta imediato para a central.

Estado atual: **front-end desktop com dados mockados**. O app móvel do agente de campo é a fase 2.

## Rodar no VS Code

Requisitos: Node.js 20.9 ou mais novo (`node -v`).

```bash
npm install
copy .env.example .env.local     # no Windows (PowerShell/cmd)
# cp .env.example .env.local     # no macOS/Linux
npm run dev
```

Abra http://localhost:3000.

| Comando | Para quê |
|---|---|
| `npm run dev` | Desenvolvimento com Turbopack. A 1ª abertura de cada tela compila (1 a 3 s); depois fica rápida. |
| `npm run dev:webpack` | Alternativa caso o Turbopack não perceba mudanças nos arquivos. Mais lento. |
| `npm run preview` | Gera a versão de produção e sobe. Velocidade real: telas pré-carregadas, troca instantânea. |

### Contas de demonstração

Senha de todas: `Itaqui@2026` · código 2FA: `123456`

| Matrícula | Perfil | O que vê |
|---|---|---|
| SA0001 | Superadmin | Tudo, inclusive usuários e perfis |
| AD0001 | Administrador | Cadastros (pessoas, áreas, câmeras, cargos, notificações) |
| GS0001 | Gestor de segurança | Trata alertas, cria regras, aprova solicitações |
| OP0001 | Operador | Monitora e trata alertas; auditoria só das próprias ações |
| AG0001 | Agente de campo | Só o app do celular (`/m`) |

## Telas (do Excalidraw)

| Rota | Bloco | Conteúdo |
|---|---|---|
| `/login` | 1 | Matrícula + senha, depois 2FA |
| `/dashboard` | 5 | KPIs, mapa do porto por status, fila de alertas, feed ao vivo |
| `/ao-vivo` | 7A | Grade de câmeras com filtros e layout 2x2/3x3 |
| `/ao-vivo/[id]` | 7B | Câmera em foco, detecções, linha do tempo, ações |
| `/alertas` | 7C + 5 | Fila por status/severidade e gaveta de detalhe (rosto x cadastro, QR, regra violada, ações) |
| `/pessoas`, `/pessoas/[id]` | 7D | Lista, perfil, regras aplicadas, passagens, bloqueio |
| `/pessoas/novo` | 8A | Assistente em 5 passos com termo LGPD |
| `/areas`, `/areas/nova` | 7E, 8B | Mapa navegável e cadastro com desenho do polígono |
| `/regras` | 7F | Matriz cargo x área, temporárias, conflitos, nova regra |
| `/solicitacoes` | 7G | Pendentes/aprovadas/negadas e decisão com prazo ou motivo |
| `/auditoria` | 7H | Linha do tempo, filtros, exportação CSV/PDF |
| `/config/*` | 8C a 8F, 9 | Usuários, câmeras, cargos, notificações e matriz de permissões |

## App do agente de campo (celular)

Rota `/m`, feita para celular (bloco 6 do Excalidraw). No computador aparece numa coluna estreita no centro; para ver como celular de verdade, use o DevTools do Chrome (F12 → ícone de celular) ou abra pelo celular na mesma rede (`http://IP-DO-PC:3000`).

| Rota | Tela |
|---|---|
| `/m` | Início: alertas perto, botão Verificar acesso, meus pedidos |
| `/m/verificar` | Leitor do QR do colete (simulado) e busca por nome/matrícula/QR |
| `/m/pessoa/[id]` | Resultado PODE / NÃO PODE por área, calculado pelas regras e pelo horário atual |
| `/m/solicitar` | Pedido de acesso ao gestor |
| `/m/alertas`, `/m/alertas/[id]` | Alerta recebido: fotos, regra violada, "Estou a caminho" e "Resolvido" com nota |
| `/m/solicitacoes` | Status dos pedidos |

Quem entra: AG0001 (vai direto para `/m` e não acessa o desktop). Gestor e superadmin veem a prévia pelo item "App do agente" no menu lateral.

## Estrutura

```
src/
  app/                 rotas (App Router). (app)/ = área logada
  components/
    ui/                primitivos da skill cult-style-ui (botões pill, bandejas, cards, rótulos)
    shell/             sidebar, topbar, sessão, logout por inatividade
    domain/            mapa do porto, câmera, alertas, regras, auditoria...
  data/*.mock.ts       DADOS MOCKADOS, um arquivo por entidade
  services/*.ts        única porta de acesso a dados (troque aqui pela API)
  lib/auth/            sessão JWT, RBAC, lockout, guardas
  lib/security/        máscara LGPD, CSV seguro, redirect seguro
  lib/validation.ts    schemas zod (mesmas regras devem existir no backend)
  types/domain.ts      contrato de dados front/API
  middleware.ts        porteiro de todas as rotas
```

## Ligar nos backends

Cada backend é ligado por uma variável em `.env.local` (veja `.env.example`). Variável vazia = aquele
serviço usa os dados de teste de `src/data`. O mapa completo (o que cada tela usa) está em
`../docs/INTEGRACAO.md`.

- Os endereços ficam **só no servidor**. O navegador fala com `/api/b/<serviço>/...` e o Next repassa
  depois de conferir sessão, origem e permissão (`src/app/api/b/[service]/[...path]/route.ts`).
- Os adaptadores que traduzem os dados dela para os tipos do front ficam em `src/services/**`
  (ex.: `src/services/epi/mappers.ts`). Se o contrato mudar, só eles mudam.
- Com `EPI_AUTH_URL` ligado, o login é o do `epi_auth` (sem 2º fator, que o backend ainda não tem)
  e o token dele vai num cookie httpOnly separado (`ita_upstream`).
- Depois de mudar `.env.local`, reinicie o `npm run dev` (ou refaça o `npm run build`).

## Segurança no front

| Camada | Onde | O que faz |
|---|---|---|
| Sessão | `lib/auth/session.ts` | JWT HS256 em cookie `httpOnly` + `SameSite=Strict` (+ `Secure` em produção). O JavaScript da página não lê o token. Expira em 30 min e renova enquanto houver uso |
| 2FA | `api/auth/verify` | Segundo fator obrigatório; pré-autenticação vale 5 min |
| Força bruta | `lib/auth/lockout.ts` | 5 erros bloqueiam por 5 min (senha e código); mensagem genérica não revela se a matrícula existe; comparação em tempo constante |
| RBAC | `lib/auth/permissions.ts` + `middleware.ts` | Cada rota exige uma permissão; perfil sem permissão vai para `/acesso-negado`. O layout e cada página revalidam (defesa em profundidade) |
| Ações | `lib/auth/guard.ts` | Todo service de mutação chama `assertCan` antes de agir |
| UI | `<Can>` / `useSession().can` | Esconde ou desabilita o que o perfil não pode (só conveniência) |
| CSRF | `lib/auth/same-origin.ts` | POST de auth exige `Origin` do próprio host |
| Headers | `next.config.ts` | CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS em produção, sem `X-Powered-By` |
| Cache | `middleware.ts` | `Cache-Control: no-store` nas telas logadas |
| Inatividade | `shell/idle-logout.tsx` | Aviso aos 14 min, logout aos 15 |
| LGPD | `lib/security/mask.ts` | CPF mascarado já no servidor; revelar exige permissão e é auditado; e-mails e URLs de câmera mascarados; consentimento biométrico no cadastro |
| Entrada | `lib/validation.ts` | zod em todos os formulários (CPF com dígito verificador, RTSP sem credencial na URL, limites de tamanho) |
| Exportação | `lib/security/csv.ts` | CSV protegido contra injeção de fórmula |
| Redirect | `lib/security/safe-redirect.ts` | `?next=` só aceita caminho interno |
| Credenciais mock | `data/credentials.mock.ts` | Marcado `server-only`: nunca vai para o navegador |

> O front não substitui a segurança do backend. A API real precisa repetir autenticação, a mesma matriz de permissões, validação e auditoria.

## Design

Segue a skill `cult-style-ui` (bandejas com cards, botões em pill, rótulos em fonte pixel, grão no fundo, transições de 150 ms) com a **marca VLI** por cima.

### Marca VLI

| Token | Cor | Uso |
|---|---|---|
| `brand-blue` / `primary` | `#0e74ba` | ação principal, foco, seleção, item ativo |
| `brand-orange` | `#ef7a1d` | destaque (palavra do título, alvo do radar, marcador do menu) |
| `brand-orange-ink` | `#c25a0c` | laranja para **texto** em fundo claro (o `#ef7a1d` tem contraste baixo no branco) |

- Arquivos em `public/brand`: `vli-logo-original.svg` (o enviado), `vli-logo.svg` (fundo claro),
  `vli-logo-dark.svg` (letras brancas, fundo escuro) e `vli-badge.svg/png` (selo quadrado: favicon e login).
- O tema é a classe `theme-itaqui` no `<html>`; os tokens ficam em `src/app/globals.css`, bloco "Marca VLI".

### Animação do login (radar → marca)

`src/components/brand/radar-to-ship.tsx` + classes `.rts-*` em `globals.css`. O radar varre, trava no
alvo laranja (o ponto do "i" da VLI) e revela a marca a partir dele. Com "reduzir movimento", fica parada.

### Fontes

A skill pede Geist Pixel Square. Enquanto ela não estiver instalada, `src/app/fonts.ts` usa Silkscreen (Google Fonts). O próprio arquivo explica como trocar.

## Dados reais x fictícios

- **Reais (fontes públicas, out/2026):** berços 98 a 108, perfil de carga, operadores (Suzano, TPSL, Tegram, Ultracargo, Granel Química, Santos Brasil), números de capacidade e as portarias Norte e Sul. Cada área traz as fontes em `info.sources` (`src/data/areas.mock.ts`) e elas aparecem na tela Áreas.
- **Fictícios:** desenho do mapa (esquemático, só respeita a ordem dos berços), capacidade/ocupação de pessoas, câmeras, responsáveis, pessoas e alertas. Inventário de CFTV e equipe de segurança não são publicados.

## Integração com o EPI Vision

O controle de acesso (quem entra onde) e a conformidade de EPI (como a pessoa está equipada) ficam separados:

| Camada | Controle de acesso | EPI Vision |
|---|---|---|
| Tipos | `src/types/domain.ts` | `src/types/epi.ts` |
| Mocks | `src/data/*.mock.ts` | `src/data/epi/*.mock.ts` |
| Serviços | `src/services/*.service.ts` | `src/services/epi/*` |
| API | `SPRING_API_URL` e (futuro) `NEXT_PUBLIC_API_URL` | `EPI_*_URL` (um por serviço) |

Telas novas:

- **/epi**: ocorrências de EPI agrupadas (sem duplicar), "ausente" x "não visível", câmeras fundidas, divergência câmera x rastreador, registro de motivo (NR-6).
- **/epi/requisitos**: EPI exigido por área, operação e função (motor de regras).
- **/epi/rastreadores**: tags nos EPIs sobre o mapa.
- **/epi/motivos**: motivos de retirada e encaminhamento ao SESMT.
- **/conformidade**: não conformidade por hora do turno, 4 turnos, mapa de calor e EPIs que mais faltam. Dados simulados; `?efeito=0` mostra que a análise não inventa padrão.
- **/m/motivo**: o agente registra o motivo no celular, com opção anônima.
- **Superadmin** (`/config/revisao`, `/config/visao`, `/config/privacidade`): revisão humana de baixa confiança, limiares/classes/treino do modelo e modo anônimo (LGPD). O treino roda no backend Python; o front só configura e acompanha.

O cálculo da conformidade (taxa, IC de Wilson e conclusão) fica em `src/lib/stats.ts` e vale igual para dado real e simulado: a API só precisa devolver as células brutas (turno x hora x área).
