# 6. Equipe e Git

## Repositório

- GitHub: **`diegovitor90/visao-do-porto`**.
- Quem entra no projeto é convidado como colaborador pelo dono (**Settings → Collaborators → Add people**) e precisa aceitar o convite.
- Existe também a organização **`visao-do-porto-vli`**, criada para guardar o projeto no nome da equipe. Mover o repositório para lá é uma decisão em aberto (ver o fim desta página).

## Fluxo de trabalho

Nunca trabalhe direto na `main`. Cada mudança vai numa branch e entra por pull request.

```powershell
git checkout main
git pull                                  # pega o que os outros enviaram
git checkout -b front/tela-de-turnos      # nova branch para a sua tarefa
# ... edita, testa ...
git add -A
git commit -m "feat(front): tela de turnos"
git push -u origin front/tela-de-turnos
```

No GitHub aparece o botão **Compare & pull request**. Abra, descreva o que mudou e peça revisão de alguém da equipe. Depois de aprovado: **Squash and merge**.

O plano Free não bloqueia push na `main` em repositório privado. A regra vale por combinado.

### Nomes de branch
- `front/...` mudanças no `frontend`
- `back/...` mudanças em `backend`
- `docs/...` documentação
- `fix/...` correção de erro

### Mensagens de commit
`tipo(parte): o que mudou`, por exemplo:
- `feat(front): filtro por turno nos incidentes`
- `fix(epi-rules): setor PATIO_CARGA fora da lista`
- `docs: guia da webcam no Windows`

## Antes de enviar

- Front: `cd frontend` e `npm run build` (confere tipos e erros).
- EPI Vision: `py -m pytest tests -q` dentro do serviço que mudou.
- Spring: `.\mvnw.cmd test`.
- Nada de `.env.local`, banco (`*.db`), evidências, `.local/` ou modelo (`*.pt`). O `.gitignore` já bloqueia.

## Quem cuida do quê

| Parte | Pasta | Contrato com o front |
|---|---|---|
| Interface | `frontend/` | `frontend/src/types/` e adaptadores em `frontend/src/services/` |
| EPI Vision | `backend/epi-vision/` | rotas em `docs/INTEGRACAO.md` |
| Cadastro e eventos | `backend/backend-springboot/` | `/api/trabalhadores`, `/api/v1/eventos` |
| Pipeline de visão | `backend/fastapi/` | `/api/v1/vision/analyze` e `/analyze/ppe` |

**Mudou uma rota ou um campo no backend?** Avise quem cuida do front e atualize `docs/INTEGRACAO.md`. No front, a tradução fica concentrada em `frontend/src/services/**` (ex.: `services/epi/mappers.ts`): só esses arquivos mudam.

## Pontos em aberto para a equipe decidir

1. Unificar os perfis do `epi_auth` e do `epi_identity` (hoje são diferentes).
2. Tirar o setor `PATIO_CARGA` dos dados de demonstração ou incluí-lo na lista oficial.
3. Guardar histórico por turno no backend, para a conformidade por turno sair do modo simulado.
4. Endpoints para motivos de retirada (NR-6), privacidade e ajustes do modelo.
5. Integração Spring Boot ↔ EPI Vision (cadastro único de trabalhadores).
6. Juntar os dois detectores de EPI (`backend/fastapi` e `epi_ppe`) num só.
7. Mover o repositório para a organização `visao-do-porto-vli` (Settings → Transfer).
6. Qual modelo de EPI usar (`best.pt` ou `best_cores.pt`).
