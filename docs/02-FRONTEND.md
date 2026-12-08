# 2. Front-end

## Rodar pela primeira vez

No terminal do VS Code (**Terminal → Novo Terminal**), dentro da pasta `visao-do-porto`:

```powershell
cd frontend
copy .env.example .env.local
npm install
npm run dev
```

Abra **http://localhost:3000**.

Antes de rodar, abra `frontend\.env.local` e troque o valor de `SESSION_SECRET` por um texto aleatório com mais de 32 caracteres.
Para gerar um:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
```

> Use sempre **localhost**, não `127.0.0.1`. O login confere a origem e recusa o endereço diferente (ver [Problemas comuns](05-PROBLEMAS.md)).

## Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | Modo desenvolvimento (Turbopack). Mudanças no código aparecem sozinhas. |
| `npm run dev:webpack` | Igual, mais lento. Use se alguma mudança não aparecer. |
| `npm run build` | Gera a versão de produção (confere tipos e erros). |
| `npm run preview` | Gera e roda a versão de produção: é a velocidade real do sistema. |
| `npm run typecheck` | Só confere os tipos do TypeScript. |

No modo `dev`, a **primeira** abertura de cada tela demora 1 a 3 segundos (o Next monta a página na hora). Da segunda vez em diante é rápida.

## Contas de demonstração (sem backend de login)

Senha de todas: **`Itaqui@2026`** · Código do 2º passo: **`123456`**

| Matrícula | Nome | Perfil | Entra em |
|---|---|---|---|
| `SA0001` | Rita Carvalho | Superadmin | Painel (vê tudo) |
| `AD0001` | Bruno Teles | Administrador | Painel |
| `GS0001` | Paulo Mendes | Gestor de segurança | Painel |
| `OP0001` | Ana Paula Reis | Operador | Painel |
| `AG0001` | Carlos Pinho | Agente de campo | App do celular (`/m`) |

Com o backend de login ligado (`EPI_AUTH_URL`), essas contas somem e vale o usuário e a senha do `epi_auth` (ver [Backends](03-BACKENDS.md)).

Segurança do login: 5 senhas erradas bloqueiam a matrícula por 5 minutos. A sessão expira após 30 minutos sem uso (aviso 1 minuto antes).

## O que cada perfil vê

| Tela | Superadmin | Admin | Gestor | Operador | Agente | Funcionário |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| Dashboard, Ao vivo | ✓ | ✓ | ✓ | ✓ | | |
| Alertas (ver) | ✓ | ✓ | ✓ | ✓ | app | |
| Alertas (tratar) | ✓ | | ✓ | ✓ | app | |
| Pessoas (ver) | ✓ | ✓ | ✓ | ✓ | app | |
| Pessoas (cadastrar, ver CPF) | ✓ | ✓ | | | | |
| Áreas e câmeras | ✓ | ✓ (edita) | ✓ | ✓ | | |
| Regras de acesso | ✓ | ✓ | ✓ (edita) | ✓ | | |
| Solicitações (aprovar) | ✓ | ver | ✓ | | pede no app | |
| Auditoria | ✓ | ✓ (tudo + exportar) | ✓ (tudo + exportar) | só as dele | | |
| EPI: incidentes, motivos | ✓ | ver | ✓ | ✓ | app | |
| EPI: requisitos (editar) | ✓ | ✓ | ✓ | | | |
| EPI: rastreadores | ✓ | ✓ | ✓ | ✓ | | |
| Conformidade por turno | ✓ | ✓ | ✓ | | | |
| Análise de imagem | ✓ | ✓ | ✓ | | | |
| Configurações: usuários | ✓ | | | | | |
| Configurações: câmeras, cargos, notificações | ✓ | ✓ | | | | |
| Configurações: serviços | ✓ | ✓ | | | | |
| Revisão humana, Visão computacional, Privacidade | ✓ | | | | | |
| App do agente (`/m`) | ✓ | | ✓ | | ✓ | |
| Meu painel (`/meu`) | ✓ | | | | | ✓ |

Itens sem permissão nem aparecem no menu. Se alguém digitar o endereço, cai em "Acesso negado". A regra é a mesma no menu, nas páginas, no proxy dos backends e nas ações (defesa em camadas). Tudo está em `frontend/src/lib/auth/permissions.ts`.

## Telas

### Operação
- **Dashboard** (`/dashboard`): números do dia, mapa do porto por status, fila de alertas e passagens em tempo real.
- **Ao vivo** (`/ao-vivo`): grade de câmeras; clique numa para ver a câmera grande com as últimas passagens. O vídeo é simulado.
- **Alertas** (`/alertas`): área restrita, conflito rosto x QR, fora do horário, câmera offline. Abra a linha para assumir, liberar, bloquear ou marcar falso positivo (com nota).

### Gestão
- **Pessoas** (`/pessoas`): lista com busca e filtros; CPF mascarado (revelar exige permissão e fica na auditoria). No perfil: dados, capacitações (NR-29, NR-35...), regras que se aplicam e passagens.
- **Cadastrar pessoa** (`/pessoas/novo`): assistente em 4 etapas (dados, cargo, biometria, QR do colete).
- **Áreas e câmeras** (`/areas`): mapa esquemático do porto com os berços 98 a 108 reais e os terminais (Tegram, TPSL, IQI16, granéis líquidos). Clique numa área para ver os dados públicos e as fontes.
- **Regras de acesso** (`/regras`): quem pode entrar onde e em que horário, por cargo ou pessoa.
- **Solicitações** (`/solicitacoes`): pedidos de acesso feitos pelo app; o gestor aprova ou nega.
- **Auditoria** (`/auditoria`): todo evento do sistema, com exportação CSV.

### Segurança do trabalho
- **EPI** (`/epi`), com 5 abas:
  - **Incidentes:** "ausente" e "não visível" separados; detecções repetidas viram uma ocorrência; câmeras que viram a mesma pessoa; divergência câmera x rastreador; parecer e registro de motivo.
  - **Eventos da câmera:** o que o pipeline de visão (`backend/fastapi`) detectou nas zonas, guardado no Spring. Confirmar, descartar (com motivo) ou marcar como indeterminado. Sem o Spring ligado, mostra eventos de exemplo.
  - **Requisitos:** que EPI cada área, operação e função exige.
  - **Rastreadores:** etiquetas nos EPIs sobre o mapa.
  - **Motivos de retirada (NR-6):** calor, tamanho, danificado... e encaminhamento ao SESMT.
- **Conformidade por turno** (`/conformidade`): a não conformidade aumenta ao longo da jornada? Taxa por hora com margem de erro, 4 turnos, mapa de calor e EPIs que mais faltam. **Dados simulados.** O link "Testar com o efeito zerado" mostra que a análise não inventa padrão.
- **Análise de imagem** (`/analise`): envie uma foto e veja as detecções. Escolha **EPI** ou **Pessoas**. Precisa do FastAPI de `backend/fastapi` ([guia 4](04-VISAO-COMPUTACIONAL.md)).

### Sistema (Configurações)
- **Usuários e perfis**, **Câmeras e leitores**, **Cargos e grupos**, **Notificações**.
- **Serviços:** status de cada backend.
- Só superadmin: **Revisão humana** (casos de confiança baixa), **Visão computacional** (limiares, classes, treino) e **Privacidade** (modo anônimo, rostos borrados, prazo de guarda).

### Celular
- **App do agente** (`/m`): início, leitor de QR (câmera do celular), consulta de pessoa ("pode entrar em X agora?"), alertas, pedido de acesso, motivo de retirada de EPI.
- **Meu painel** (`/meu`): o trabalhador vê só as próprias ocorrências e registra um motivo, anonimamente se quiser. Aparece com o login real (perfil `FUNCIONARIO`).

No computador, o app aparece numa coluna do tamanho de um celular. Para testar no celular de verdade, na mesma rede Wi-Fi: rode `npm run dev -- -H 0.0.0.0` e abra `http://IP-DO-COMPUTADOR:3000` no celular.

## Tema e marca

- Claro e escuro: botão de sol/lua no topo (fica salvo no navegador).
- Cores VLI: azul `#0e74ba` (ações), laranja `#ef7a1d` (destaques). Em texto sobre fundo claro usamos `#c25a0c`, porque o laranja original fica pouco legível.
- Logos em `frontend/public/brand/`. Detalhes no `frontend/README.md`.

## Próximo passo

[3. Backends](03-BACKENDS.md)
