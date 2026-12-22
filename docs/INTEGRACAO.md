# Integração front × backends

O front (Next.js) é o único que o navegador acessa. Ele fala com os backends **pelo servidor**:

```text
Navegador ──► Next (/api/b/<serviço>/...) ──► Spring Boot · Vision API · EPI Vision
               confere sessão, origem e permissão
```

## O que cada tela usa

| Tela | Serviço | Rotas do backend | Sem o serviço |
|---|---|---|---|
| Login | `epi_auth` | `POST /auth/login` | contas de demonstração |
| Pessoas, perfil | Spring Boot | `GET/POST /trabalhadores`, `PATCH /{id}/ativo` | dados de teste |
| Capacitações (no perfil) | Spring Boot | `GET/POST /trabalhadores/{id}/capacitacoes` | dados de teste |
| Câmeras (config) | `epi_tracker` | `GET/POST /cameras` | dados de teste |
| EPI · incidentes | `epi_incident` + `epi_tracker` | `GET /incidents`, `POST /incidents/{id}/review`, `GET /inconsistencies` | dados de teste |
| EPI · requisitos | `epi_rules` | `GET/POST/PUT/DELETE /rules` | dados de teste |
| EPI · rastreadores | `epi_tracker` | `GET /trackers`, `GET /ppe`, `GET /inconsistencies` | dados de teste |
| Revisão humana | `epi_identity` | `GET /recognition/events?requires_review=true`, `POST /recognition/review` | dados de teste |
| Análise de imagem | FastAPI (`backend/fastapi`) | `POST /vision/analyze` (pessoas) e `POST /vision/analyze/ppe` (EPI) | tela avisa que está desligada |
| EPI → Eventos da câmera | Spring Boot | `GET /v1/eventos`, `PATCH /v1/eventos/{id}/revisao`; foto da evidência em FastAPI `GET /evidencias/{ref}` | eventos de exemplo |
| Status dos serviços | todos | `/health` (Vision: `/vision/status`) | mostra "dados de teste" |
| Meu painel (funcionário) | `epi_incident` | `GET /incidents` (o backend filtra pelo token) | dados de teste |

Ainda **só no front** (o backend dela não tem): motivos de retirada (NR-6), política de privacidade,
ajustes/treino do modelo, conformidade por turno (simulada), controle de acesso por área/horário,
alertas de acesso, solicitações e auditoria.

## Perfis

| epi_auth | Front | Observação |
|---|---|---|
| `SUPERVISOR` | gestor | ou superadmin/admin via `EPI_SUPERADMIN_USERS` / `EPI_ADMIN_USERS` |
| `OPERADOR` | operador | ou agente (app de campo) via `EPI_AGENT_USERS` |
| `FUNCIONARIO` | funcionário | só vê `/meu` (próprias ocorrências e registro de motivo) |

## Achados no backend (para alinhar com a equipe)

1. **`epi_identity` não aceita o token do `epi_auth`.** Os perfis são diferentes
   (`SUPERVISOR/OPERADOR` × `ADMIN/SECURITY_MANAGER/OPERATOR`). O front contorna como o próprio
   `epi_incident` faz: gera no servidor um token de serviço de 5 min com `EPI_JWT_SECRET`.
   Ideal: unificar os perfis no `epi_auth`.
2. **Setor `PATIO_CARGA`** aparece nos dados de demonstração, mas não está na lista oficial de 6 setores
   (`SetorPortuario`). O front trata como "Pátio de carga".
3. **Incidente não fecha à mão**: quem fecha é o motor de regras. "Orientado", "Resolver" e
   "Falso positivo" viram parecer (`CONFIRMED`/`DISMISSED`) no `epi_incident`.
4. **Spring sem CPF, QR do colete e validade.** Esses campos ficam vazios até o cadastro ter.
5. **Sem persistência por turno** (doc dela): a conformidade por turno segue simulada.
6. **Integração Spring ↔ FastAPI ainda não existe** no backend; hoje cada um é chamado direto pelo front.

## Testado

Em 06/12/2026, com os serviços do EPI Vision rodando (`start_demo.py --mock --evidence`):
login real, regras, câmeras, rastreadores, identidade e status vieram do backend; um parecer feito
na tela de EPI chegou ao `epi_incident` como `CONFIRMED`, com o revisor verificado pelo login.
Spring Boot e Vision API não puderam ser executados no ambiente de teste (sem Maven e sem o peso YOLO):
os adaptadores seguem o código e os DTOs do repositório.
