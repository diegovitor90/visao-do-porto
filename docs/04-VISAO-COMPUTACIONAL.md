# 4. Visão computacional

A visão computacional roda **nos backends em Python**. O front não analisa imagem: ele mostra o que foi detectado e deixa as pessoas agirem.

## Como funciona

```text
Câmera ──► epi_ppe (YOLO: pessoa, capacete, colete)
            └─► epi_fusion (junta as câmeras que viram a mesma pessoa)
                 └─► epi_rules (decide: conforme, não conforme, indeterminado)
                      └─► epi_incident (abre a ocorrência, sem duplicar)
                           └─► Front: EPI → Incidentes
```

Princípios do projeto:
- **Quem decide a conformidade é o motor de regras**, não a câmera nem a tela.
- **"Não visível" não é "ausente".** Se a cabeça saiu do quadro, o resultado é "sem observação", nunca violação.
- Incidente só abre depois de **3 segundos contínuos** de violação (evita alarme falso).
- **Modo anônimo** por padrão no front: nomes só aparecem em caso grave e persistente; rostos borrados nas evidências.

Há dois modelos diferentes:

| Modelo | Serviço | Detecta | Onde está |
|---|---|---|---|
| YOLO11n | FastAPI (`backend/fastapi`) | Pessoas | Baixa sozinho na primeira análise |
| Modelo de EPI (YOLO26s) | FastAPI (`backend/fastapi`) | Capacete e colete | Ver `docs/AVALIACAO_VC.md` e `backend/fastapi/training` |
| `best.pt` (YOLOv8n treinado) | epi_ppe | Pessoa, capacete, colete | **Fora do Git**: peça à equipe (ver `backend/epi-vision/docs/MODELO.md`) |

---

## A. Pipeline de visão (backend/fastapi)

É o serviço do Gustavo e do Diego: analisa foto, vídeo, webcam e câmera IP (RTSP), acompanha cada pessoa (ByteTrack), confere as zonas e manda os eventos para o Spring Boot. Detalhes em [ACOMPANHAMENTO_VC.md](ACOMPANHAMENTO_VC.md), [ZONAS.md](ZONAS.md) e [contrato-ia-backend.md](contrato-ia-backend.md).

No front ele aparece em dois lugares:
- **Análise de imagem**: escolha **EPI** (`/vision/analyze/ppe`) ou **Pessoas** (`/vision/analyze`) e envie uma foto.
- **EPI → Eventos da câmera**: os eventos que o pipeline gerou e o Spring guardou, com botões para confirmar, descartar ou marcar como indeterminado.

### Primeira vez

```powershell
cd backend\fastapi
py -3.12 -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

A instalação baixa PyTorch e Ultralytics (cerca de 1 a 2 GB). Demora.

### Toda vez

```powershell
cd backend\fastapi
.venv\Scripts\Activate.ps1
py -m uvicorn main:app --host 127.0.0.1 --port 8100
```

Rode **de dentro da pasta** `fastapi`.

> **Porta 8100, não 8000.** O README do pipeline usa 8000, mas essa porta é do `epi_ppe` (EPI Vision). Se for subir os dois, use 8100 aqui e avise o Spring: no terminal do Spring, antes de rodar, `$env:VISION_API_URL="http://127.0.0.1:8100"`.

### Ligar no front

```ini
VISION_API_URL=http://127.0.0.1:8100/api/v1
```

Reinicie o `npm run dev`. Abra **Segurança do trabalho → Análise de imagem**, arraste uma foto (JPEG ou PNG, até 5 MB, até 20 megapixels) e clique em **Analisar**.

- A primeira análise baixa o `yolo11n.pt` (cerca de 5 MB) e pode levar alguns segundos.
- As caixas aparecem em laranja com a classe e a confiança. O controle **Confiança mínima** esconde detecções fracas.
- A imagem não é salva em lugar nenhum.
- Use só imagens autorizadas (LGPD).

Conferir direto na API: `http://127.0.0.1:8100/docs` e `http://127.0.0.1:8100/api/v1/vision/status`.

Para ver eventos em **EPI → Eventos da câmera**, o Spring precisa estar ligado (`SPRING_API_URL`) e o pipeline precisa ter processado um vídeo ou câmera com zonas cadastradas (veja [ROTEIRO_TESTES_VC.md](ROTEIRO_TESTES_VC.md)).

---

## B. Detecção de EPI pela webcam (epi_ppe + pipeline)

Para ver capacete e colete sendo detectados ao vivo e virando incidente no front.

### O que precisa
- O EPI Vision preparado ([guia 3, parte A](03-BACKENDS.md#a-epi-vision-python-312)).
- O modelo `best.pt` (peça à equipe). Guarde fora do repositório, ex.: `C:\modelos\best.pt`.
- Uma webcam.
- No mesmo venv do EPI Vision, as bibliotecas de visão:

```powershell
cd backend\epi-vision
.venv\Scripts\Activate.ps1
pip install ultralytics opencv-python
```

### Terminal 1: serviços com o modelo real

```powershell
cd backend\epi-vision
.venv\Scripts\Activate.ps1
$env:EPI_JWT_SECRET="o-seu-segredo"
$env:INC_SERVICE_KEY="a-sua-chave"
py epi_integration\scripts\start_demo.py --model C:\modelos\best.pt --evidence
```

Espere "Tudo pronto". Ele imprime o código do funcionário de demonstração (ex.: `FUNC-000001`).

### Terminal 2: a câmera

```powershell
cd backend\epi-vision\epi_integration
..\.venv\Scripts\Activate.ps1
$env:EPI_PIPELINE_DEMO_EMPLOYEE_SEED="FUNC-000001"
$env:EPI_PIPELINE_OPERATION="GERAL"
$env:EPI_PIPELINE_BLIND_REGIONS="feet,hands"
$env:EPI_PIPELINE_TRACKER_URL="http://127.0.0.1:8010/api/v1"
$env:EPI_PIPELINE_TRACKER_AREA_ID="PATIO-02"
$env:EPI_PIPELINE_SEND_EVIDENCE="true"
$env:EPI_PIPELINE_INCIDENT_SERVICE_KEY=$env:INC_SERVICE_KEY
py scripts\run_camera_demo.py --source 0 --camera-id CAM-ENTRY-02
```

- `--source 0` é a primeira webcam. Pode ser também um vídeo (`--source video.mp4`) ou uma câmera IP (`--source rtsp://...`).
- `EPI_PIPELINE_BLIND_REGIONS=feet,hands`: o modelo não vê botas e luvas, então pés e mãos ficam como "não observáveis".
- Sem webcam ou sem modelo, simule uma violação: `$env:EPI_PIPELINE_DEMO_SCENARIO="missing_helmet"`.

### Roteiro de teste
1. Com capacete e colete: conforme, sem incidente.
2. Tire o capacete por mais de 3 segundos: incidente aberto.
3. No front, **EPI → Incidentes**: aparece "Capacete ausente". Abra, escreva uma nota e clique **Orientado no local**: o parecer vai para o backend.
4. Ponha o capacete de volta: o incidente se resolve sozinho.

Por padrão o front mostra "Anônimo". Para ver o nome, desligue o modo anônimo em **Configurações → Privacidade** (superadmin).

O supervisor só vê trabalhadores dos setores dele. Se a lista vier vazia, confira o setor do funcionário de demonstração ([Problemas comuns](05-PROBLEMAS.md)).

---

## Limites atuais (dizer com honestidade)

- **Identidade é simulada** na demonstração: não há reconhecimento facial real.
- **Luvas e botas não são detectadas.** O retreino experimental marcou mão nua como luva e não foi adotado.
- O modelo é pequeno (YOLOv8n): pode errar com pouca luz, ângulo ruim ou oclusão.
- A tela **Ao vivo** do front mostra vídeo simulado, sem as caixas da detecção por cima.
- **Conformidade por turno** usa dados simulados até o backend guardar histórico.
- As telas **Visão computacional** (limiares, treino) e **Privacidade** do front ainda não estão ligadas a um backend: o treino roda por script (`backend/epi-vision/docs/notebooks`).

## Próximo passo

[5. Problemas comuns](05-PROBLEMAS.md)
