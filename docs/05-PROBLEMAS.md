# 5. Problemas comuns

## Front-end

**"Origem inválida." ao entrar**
Você abriu por `http://127.0.0.1:3000`. Use **`http://localhost:3000`**. O login confere se a origem é a mesma do servidor (proteção contra CSRF).

**Mudei o `.env.local` e nada mudou**
O Next só lê o `.env.local` ao iniciar. Pare (`Ctrl+C`) e rode `npm run dev` de novo.

**Mudei o código e a tela não atualizou**
Recarregue a página. Se continuar, pare e use `npm run dev:webpack`.

**Telas demoram para abrir**
No `npm run dev`, a primeira abertura de cada tela compila a página (1 a 3 s). Para ver a velocidade real: `npm run preview`.

**`Port 3000 is in use`**
Já tem um front rodando. Feche o outro terminal ou rode `npm run dev -- -p 3001`.

**`SESSION_SECRET ausente ou curto`** (só no build de produção)
Preencha o `SESSION_SECRET` no `.env.local` com 32+ caracteres.

**`Failed to fetch font Silkscreen`** no build
O build baixa a fonte do Google Fonts. Precisa de internet. Sem internet, use `npm run dev`.

**"Um serviço não respondeu"**
Um backend ligado no `.env.local` está fora do ar ou recusou o acesso. Veja qual em **Configurações → Serviços**. Para voltar aos dados de teste, apague a variável daquele serviço e reinicie.

**Entrei e caí em "Acesso negado"**
O perfil não tem permissão para aquela tela (tabela no [guia 2](02-FRONTEND.md#o-que-cada-perfil-vê)). O agente só usa `/m` e o funcionário só `/meu`.

## EPI Vision

**`Activate.ps1 não pode ser carregado`**
Rode uma vez: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` e responda `S`.

**`--evidence exige EPI_JWT_SECRET e INC_SERVICE_KEY`**
Defina as duas variáveis no mesmo terminal antes do `start_demo.py` ([guia 3](03-BACKENDS.md#a-epi-vision-python-312)).

**Login diz "usuário ou senha inválidos"**
O usuário precisa ser criado com o mesmo `AUTH_DB_PATH` que o `start_demo.py` usa (`backend\epi-vision\.local\auth.db`). Crie de novo seguindo o guia 3. Após 5 erros a conta bloqueia por um tempo.

**Incidentes vazios mesmo com detecção**
O supervisor só vê trabalhadores dos setores dele. O funcionário de demonstração é criado com o setor `PATIO_CARGA`, que não está na lista oficial. Crie o usuário com `--sectors` incluindo o setor do funcionário, ou troque o setor do funcionário para um oficial. O serviço guarda o setor em cache por alguns segundos.

**Revisão humana dá erro de token**
O `epi_identity` não aceita o token do login (perfis diferentes). O front gera um token de serviço próprio: confira se `EPI_JWT_SECRET` no `.env.local` é **o mesmo** usado no `start_demo.py`.

**Porta ocupada (`address already in use`)**
Algum serviço ficou aberto. Feche os terminais antigos ou, no PowerShell:
`Get-NetTCPConnection -LocalPort 8004 | Select OwningProcess` e encerre o processo no Gerenciador de Tarefas.

## Spring Boot

**`JAVA_HOME is not set` ou versão errada**
Instale o Java 21 (adoptium.net) e abra um terminal novo.

**Dados sumiram**
O banco é H2 em memória: tudo some ao encerrar. É o comportamento atual do projeto.

## Pipeline de visão (backend/fastapi)

**`No module named ultralytics`**
O venv não está ativo ou a instalação falhou. Ative (`.venv\Scripts\Activate.ps1`) e rode `pip install -r requirements.txt` de novo.

**Primeira análise muito lenta**
Ela carrega o PyTorch e os pesos de `backend/fastapi/models/`. As próximas são rápidas.

**`Erro na análise` no modo EPI**
Falta o peso `best_epi_grupo_yolo26s.pt` em `backend/fastapi/models/` (fica fora do Git; peça à equipe).

**Porta 8000 em uso**
É o `epi_ppe` do EPI Vision. Suba o FastAPI com `--port 8100`.

**`Imagem excede o limite`**
Máximo de 5 MB e 20 megapixels. Reduza a foto.

## Git e GitHub

**`fatal: not a git repository`**
O terminal não está na pasta do projeto. `cd` até `visao-do-porto`.

**`Repository not found` ao clonar ou enviar**
Você precisa ter aceitado o convite de colaborador do repositório.

**`rejected (fetch first)` ao enviar**
Alguém enviou antes. Rode `git pull --rebase` e envie de novo.

**Subi um `.env.local` sem querer**
Avise a equipe na hora, troque todos os segredos que estavam nele e peça a um dono para limpar o histórico. O `.gitignore` já bloqueia esse arquivo; só acontece se forçar.
