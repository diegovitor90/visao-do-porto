# 3. Backends

O front funciona sem nenhum backend. Ligue só o que você precisa testar.

## Como o front encontra os backends

Tudo fica em `frontend\.env.local`. Cada serviço tem uma variável. **Vazia = dados de teste.**

| Variável | Serviço | Porta | Pasta |
|---|---|---|---|
| `EPI_AUTH_URL` | Login (epi_auth) | 8006 | `backend/epi-vision/epi_auth` |
| `EPI_PPE_URL` | Detecção de EPI (YOLO) | 8000 | `backend/epi-vision/epi_ppe` |
| `EPI_IDENTITY_URL` | Identidade e revisão | 8001 | `backend/epi-vision/epi_identity` |
| `EPI_FUSION_URL` | Fusão de câmeras | 8002 | `backend/epi-vision/epi_fusion` |
| `EPI_RULES_URL` | Regras de EPI | 8003 | `backend/epi-vision/epi_rules` |
| `EPI_INCIDENT_URL` | Incidentes | 8004 | `backend/epi-vision/epi_incident` |
| `EPI_ALERTS_URL` | Alertas | 8005 | `backend/epi-vision/epi_alerts` |
| `EPI_TRACKER_URL` | Câmeras e rastreadores | 8010 | `backend/epi-vision/epi_tracker` |
| `SPRING_API_URL` | Trabalhadores, capacitações e eventos da visão | 8080 | `backend/backend-springboot` |
| `VISION_API_URL` | Pipeline de visão | 8100 | `backend/fastapi` |

Outras variáveis do `.env.local`:

| Variável | Para quê |
|---|---|
| `SESSION_SECRET` | Assina a sessão do front. Obrigatória, 32+ caracteres, nunca no Git. |
| `EPI_JWT_SECRET` | O mesmo segredo dos serviços do EPI Vision. Necessário para a revisão humana (epi_identity). |
| `EPI_SUPERADMIN_USERS` | Usuários do epi_auth que viram superadmin no front (separados por vírgula). |
| `EPI_ADMIN_USERS` | Usuários que viram administrador. |
| `EPI_AGENT_USERS` | Operadores que usam o app de campo (`/m`). |

**Depois de mudar o `.env.local`, pare o `npm run dev` (Ctrl+C) e rode de novo.** Com `npm run preview`, refaça o build.

Os endereços ficam só no servidor: o navegador fala com `/api/b/<serviço>/...` e o Next repassa depois de conferir sessão, origem e permissão. O backend confere o próprio token de novo.

---

## A. EPI Vision (Python 3.12)

Sobe os 8 serviços de uma vez, com um funcionário de demonstração e câmeras de exemplo.

### Primeira vez: preparar o ambiente

```powershell
cd backend\epi-vision
py -3.12 -m venv .venv
.venv\Scripts\Activate.ps1
pip install fastapi "uvicorn[standard]" pydantic pydantic-settings httpx pyjwt sqlalchemy aiosqlite greenlet cryptography numpy python-multipart
```

Se o `Activate.ps1` der erro de permissão, rode uma vez `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` e responda `S`.

### Toda vez: subir os serviços (Terminal 1)

```powershell
cd backend\epi-vision
.venv\Scripts\Activate.ps1
$env:EPI_JWT_SECRET="troque-por-um-segredo-com-mais-de-32-caracteres"
$env:INC_SERVICE_KEY="troque-por-outra-chave-de-servico"
py epi_integration\scripts\start_demo.py --mock --evidence
```

- `--mock`: detector simulado, sem modelo YOLO (para testar o fluxo). Para detecção real, veja o [guia 4](04-VISAO-COMPUTACIONAL.md).
- `--evidence`: liga o login (epi_auth) e as evidências em imagem dos incidentes.
- Espere a mensagem **"Tudo pronto"**. Ctrl+C encerra todos os serviços.

### Primeira vez: criar seu usuário de login (Terminal 2)

Com o Terminal 1 rodando, abra outro terminal:

```powershell
cd backend\epi-vision
.venv\Scripts\Activate.ps1
$env:EPI_JWT_SECRET="o-mesmo-segredo-do-terminal-1"
$env:AUTH_DB_PATH="$PWD\.local\auth.db"
cd epi_auth
py -m app.cli create-user --username seu.nome --name "Seu Nome" --role SUPERVISOR --sectors GRANEIS_SOLIDOS,GRANEIS_LIQUIDOS,CARGA_GERAL_CELULOSE,PIER_BORDO,MANUTENCAO_ENGENHARIA,GUARDA_PORTUARIA
```

Ele pede a senha duas vezes. Perfis possíveis:

| `--role` | Vira no front | Observação |
|---|---|---|
| `SUPERVISOR` | Gestor (ou superadmin/admin pelas variáveis) | `--sectors`: só vê trabalhadores desses setores |
| `OPERADOR` | Operador (ou agente pela variável) | Vê tudo, mas não dá parecer em incidente |
| `FUNCIONARIO` | Funcionário (`/meu`) | Precisa de `--employee-code FUNC-000001` |

Setores oficiais: `GRANEIS_SOLIDOS`, `GRANEIS_LIQUIDOS`, `CARGA_GERAL_CELULOSE`, `PIER_BORDO`, `MANUTENCAO_ENGENHARIA`, `GUARDA_PORTUARIA`.

### Ligar no front

No `frontend\.env.local`:

```ini
EPI_AUTH_URL=http://127.0.0.1:8006/api/v1
EPI_PPE_URL=http://127.0.0.1:8000/api/v1
EPI_IDENTITY_URL=http://127.0.0.1:8001/api/v1
EPI_FUSION_URL=http://127.0.0.1:8002/api/v1
EPI_RULES_URL=http://127.0.0.1:8003/api/v1
EPI_INCIDENT_URL=http://127.0.0.1:8004/api/v1
EPI_ALERTS_URL=http://127.0.0.1:8005/api/v1
EPI_TRACKER_URL=http://127.0.0.1:8010/api/v1
EPI_JWT_SECRET=o-mesmo-segredo-do-terminal-1
EPI_SUPERADMIN_USERS=seu.nome
```

Reinicie o `npm run dev` e entre com `seu.nome` e a senha criada (sem código de 2º passo: o login dela ainda não tem).

### Conferir

- **Configurações → Serviços**: os 8 devem aparecer "no ar".
- **EPI → Requisitos**: regras vindas do `epi_rules` (ex.: `PATIO_CARGA`).
- **Configurações → Câmeras**: câmeras de exemplo do `epi_tracker`.
- **EPI → Incidentes**: vazio até haver detecção. Para gerar, rode a câmera ([guia 4](04-VISAO-COMPUTACIONAL.md)).

Dados ficam em `backend\epi-vision\.local\` (ignorado pelo Git). Câmeras cadastradas ficam em `%USERPROFILE%\.epi_vision\cameras.json`.

---

## B. Spring Boot (Java 21)

Cadastro de trabalhadores e capacitações. Banco H2 **em memória**: os dados somem ao encerrar.

```powershell
cd backend\backend-springboot
.\mvnw.cmd spring-boot:run
```

A primeira vez baixa o Maven e as dependências (alguns minutos). Pronto em `http://127.0.0.1:8080/api/health`.

No `frontend\.env.local`:

```ini
SPRING_API_URL=http://127.0.0.1:8080/api
```

Conferir: **Pessoas** passa a listar os trabalhadores do Spring (vazio no início). Cadastre um em **Cadastrar pessoa** e registre uma capacitação no perfil dele.

O Spring ainda não guarda CPF, QR do colete e validade: esses campos ficam vazios. Detalhes da API em [CAPACITACOES.md](CAPACITACOES.md). Com o Spring ligado, **EPI → Eventos da câmera** lista os eventos reais (`/api/v1/eventos`) e a revisão é salva lá.

---

## C. Pipeline de visão (backend/fastapi, Python 3.12)

Análise de foto (pessoas e EPI), vídeo, webcam e câmera IP, com zonas e eventos. Passo a passo no [guia 4](04-VISAO-COMPUTACIONAL.md#a-pipeline-de-visão-backendfastapi) e no README da raiz.

```ini
VISION_API_URL=http://127.0.0.1:8100/api/v1
```

---

## Ordem para subir tudo

1. Terminal 1: EPI Vision (`start_demo.py`).
2. Terminal 2: Spring Boot.
3. Terminal 3: pipeline de visão (`backend/fastapi`, porta 8100).
4. Terminal 4: `cd frontend` e `npm run dev`.

## Próximo passo

[4. Visão computacional](04-VISAO-COMPUTACIONAL.md)
