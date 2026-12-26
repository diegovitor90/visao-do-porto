# Visão do Porto (Port Vision)

English | [Português](README.pt-BR.md)

Academic MVP that supports safety in port areas. FastAPI analyses images and
videos, tracks people and personal protective equipment (PPE), evaluates zones
and generates events with evidence. Spring Boot stores zones and rules, receives
events and records their review. The React/Vite frontend demonstrates image analysis.

| Component | Available flow | Evidence |
| --- | --- | --- |
| FastAPI | Images, YOLO11n, YOLO26s, ByteTrack, rules, video files, webcam and RTSP | pytest suite and [CPU measurements](docs/AVALIACAO_VC.md) |
| Spring Boot | Workers, training records, image forwarding, zone registration, events and review | JUnit 5 and MockMvc |
| Frontend | Dashboard and upload through the Vite proxy | Local build and proxy check |

The linked documents are in Portuguese:
[Status of T01 to T18](docs/ACOMPANHAMENTO_VC.md) ·
[AI–backend contract](docs/contrato-ia-backend.md) ·
[Zones and rules](docs/ZONAS.md) ·
[Test script](docs/ROTEIRO_TESTES_VC.md) ·
[Evaluation](docs/AVALIACAO_VC.md) ·
[Limitations and open items](docs/LIMITACOES_VC.md)

```text
Frontend → Vite proxy → FastAPI                       (default)
Frontend → Vite proxy → Spring Boot → FastAPI         (via VISION_API_TARGET)
Image/video → FastAPI → models → events/evidence → SQLite → Spring Boot
FastAPI ← zones and rules ← Spring Boot
Administrative client → Spring Boot → JPA / H2
```

## Start in three PowerShell terminals

Run each block in a separate terminal, starting from the repository root.

**Spring Boot** with JDK 21 and the Maven Wrapper. The service listens on `127.0.0.1:8080`.

```powershell
cd backend/backend-springboot
.\mvnw.cmd test
.\mvnw.cmd spring-boot:run
```

Add `-o` when all plugins and dependencies are already cached.

**FastAPI** with Python 3.11 or 3.12. Validation used Python 3.12.7.

```powershell
cd backend/fastapi
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000 --timeout-graceful-shutdown 10
```

Reuse `.venv` if it is already set up. From another directory, add
`--app-dir C:/path/backend/fastapi` to Uvicorn. OpenAPI is available at
`http://127.0.0.1:8000/docs`. With the local weights in place, run the separate
real test with `.\.venv\Scripts\python.exe -m pytest -q -m slow integracao`.

**Frontend** with Node.js 20.19+ or 22.12+. The build was checked on Node 20.20.2.

```powershell
cd frontend
npm ci
npm run build
$env:VISION_API_TARGET = 'http://127.0.0.1:8080'
npm run dev -- --host 127.0.0.1
```

Open `http://127.0.0.1:5173`. `frontend/.env.example` points to Spring at
`127.0.0.1:8080`. To use FastAPI directly, set
`VISION_API_TARGET=http://127.0.0.1:8000` or keep the Vite default by leaving the
variable unset. Restart Vite after changing the target.

Local adjustment T16 shows `vest` as **Colete** (vest), `no_helmet` as
**Sem capacete** (no helmet) and `no_vest` as **Sem colete** (no vest). The
`safety_vest` alias also appears as **Colete**. The build and the nine active
Playwright tests passed before and after the change. Browser validation confirmed
both proxy targets. [T16 results](docs/ACOMPANHAMENTO_VC.md).

## Weights and configuration

Place the local weights in `backend/fastapi/models/`. The API loads the models on
demand, on CPU. Install packages and obtain the weights while preparing the environment.

| Weights | Use | Source and SHA-256 |
| --- | --- | --- |
| `yolo11n.pt` | People and ByteTrack | [Ultralytics Assets v8.4.0](https://github.com/ultralytics/assets/releases/tag/v8.4.0). `0ebbc80d4a7680d14987a577cd21342b65ecfd94632bd9a8da63ae6417644ee1` |
| `best_epi_grupo_yolo26s.pt` | Helmet, vest and signs of absence | [Model card and training check](backend/fastapi/training/MODEL_CARD_epi_v1.md) |

| Variable | Default |
| --- | --- |
| `VISION_MODELS_DIR` | `backend/fastapi/models`. Legacy YOLO11n fallback next to the API |
| `SPRING_BASE_URL` | `http://127.0.0.1:8080` |
| `VISION_API_URL` | `http://127.0.0.1:8000`, target of the Spring client |
| `VISION_API_TARGET` | `http://127.0.0.1:8000`, target of the Vite proxy |
| `VISION_EVIDENCE_DIR` | `backend/fastapi/evidencias` |
| `VISION_EVENTS_FILE` | `backend/fastapi/eventos_locais.jsonl` |
| `VISION_EVENT_QUEUE` | `backend/fastapi/eventos.sqlite3` |
| `VISION_ZONES_CACHE` | `backend/fastapi/zonas_cache` |

## Test the vision service

The [manual PowerShell script](docs/ROTEIRO_TESTES_VC.md) covers images, video,
tracking, zones, events, evidence and webcam.

JPEG and PNG up to 5 MiB and 20 megapixels. Use the multipart field `file`.

```powershell
curl.exe -F "file=@C:/path/image.png;type=image/png" http://127.0.0.1:8000/api/v1/vision/analyze
curl.exe -F "file=@C:/path/image.png;type=image/png" http://127.0.0.1:8080/api/v1/vision/analyze/ppe
```

From `backend/fastapi`, test a video with the local example zones. Replace
`--zonas ...` with `--spring` to read the registered zones and publish events. To
measure only people and ByteTrack, pass `--track` as the only detection option.
Without `--sem-descarte` (no frame dropping), the reader may replace late frames.

```powershell
.\.venv\Scripts\python.exe -m vision.cli --source C:/path/video.mp4 --epi models/best_epi_grupo_yolo26s.pt --zonas zonas/CAM-LAB-01.exemplo.json --camera CAM-LAB-01 --sem-descarte --saida "$env:TEMP/porto-anotado.mp4"
```

For RTSP, put the URL in the local variable `PORTO_RTSP_URL` and send the
configuration `@{camera_id='CAM-LAB-02'; source='RTSP'; rtsp_url=$env:PORTO_RTSP_URL}`.
The next example uses a webcam and opens the annotated stream as MJPEG. Stop
`curl` with Ctrl+C before running the DELETE.

```powershell
$api = 'http://127.0.0.1:8000'
$config = @{camera_id='CAM-LAB-01'; source='WEBCAM'; webcam_index=0}
$fonte = Invoke-RestMethod "$api/api/v1/sources" -Method Post -ContentType 'application/json' -Body ($config | ConvertTo-Json)
curl.exe --output "$env:TEMP/porto-stream.mjpeg" "$api/api/v1/sources/$($fonte.id)/stream"
Invoke-RestMethod "$api/api/v1/sources/$($fonte.id)" -Method Delete
```

To register areas, use the [PUT example](docs/ZONAS.md). Reviews use
`PATCH /api/v1/eventos/{id}/revisao` with `{"status":"CONFIRMADO"}` (confirmed).
For `DESCARTADO` (dismissed), include `motivo` (reason).

## Routes

| Service | Method and path |
| --- | --- |
| Both | GET `/api/health`, GET `/api/v1/vision/status` |
| Both | POST `/api/v1/vision/analyze`, POST `/api/v1/vision/analyze/ppe` |
| FastAPI | POST `/api/v1/sources`, DELETE `/api/v1/sources/{id}`, GET `/api/v1/sources/{id}/stream` |
| FastAPI | GET `/api/v1/evidencias/{evidence_ref}` |
| Spring Boot | GET/PUT `/api/v1/cameras/{cameraId}/zonas` |
| Spring Boot | POST/GET `/api/v1/eventos`, GET `/api/v1/eventos/{id}`, PATCH `/api/v1/eventos/{id}/revisao` |
| Spring Boot | POST/GET `/api/trabalhadores`, GET `/api/trabalhadores/{id}`, [training record routes](docs/CAPACITACOES.md) |

## CPU measurements

Windows 11, Intel Core i7-1165G7, Python 3.12.7, Ultralytics 8.4.212, Torch 2.15.0,
OpenCV 5.0.0.93 and lap 0.5.12. Three-second clips with `--sem-descarte` and
annotated video. Latency includes waiting, processing and writing the frame.

| Configuration | Resolution | Frames | FPS | Median (ms) | p95 (ms) |
| --- | --- | ---: | ---: | ---: | ---: |
| YOLO11n + ByteTrack | 360×640 | 75 | 6.76 | 117.81 | 183.93 |
| YOLO11n + ByteTrack + YOLO26s | 360×640 | 75 | 3.88 | 395.45 | 495.71 |
| YOLO11n + ByteTrack + YOLO26s | 640×360 | 72 | 4.43 | 306.28 | 383.35 |

Sources, labels and procedure are in the [computer vision evaluation](docs/AVALIACAO_VC.md).

## Validation and limits of the pilot

The pilot is academic and experimental. It has not been validated for real port
operations. Image analysis is integrated into the frontend; the dashboard, map,
alerts and review screens are still demonstrations. Real management of zones and
events is available through the Spring Boot APIs, and the annotated stream through
the FastAPI API.

| Limitation | Impact | Priority |
| --- | --- | --- |
| Zones are loaded at session start and on reconnection | Changes in Spring do not reach the active source immediately | Medium |
| Spring unavailable and zone cache missing or invalid | Inference continues, but zone violations are not evaluated | Medium |
| In-memory H2 | Zones, events and reviews are lost when Spring restarts | High for production |
| Full pipeline on CPU: 3.88 to 4.43 FPS in the measured clips | Limited monitoring capacity; live performance not yet validated | Medium |
| No authentication or reviewer identification | Unsuitable for public exposure | High for production |
| Physical webcam and RTSP camera stream | Validation with real equipment is pending | Medium |
| Event quality and calibration (T17) | Precision, recall and other empirical metrics depend on manual labels | High for scientific validation |

Run on loopback (`127.0.0.1`) with data authorised for testing. The `track_id` is
temporary and scoped to one camera and session. A restricted area flags presence
without evaluating access authorisation (`NAO_AVALIADA`, not evaluated). The SQLite
queue and local JPEGs persist on disk, but do not automatically restore history
already confirmed by Spring. See [limitations and next steps](docs/LIMITACOES_VC.md).

Tasks T01–T16 and T18 are recorded as implemented locally; T17 remains partial.
Group approval of D1–D7, licence confirmation (D8) and formal acceptance of T16 by
the frontend team are still pending. Results of the previous run are in the
[progress log](docs/ACOMPANHAMENTO_VC.md). The next practical validation will be
done with the team; this documentation revision adds no new results from a physical
camera or empirical evaluation.

[Original plan](docs/PLANO_MVP.md) · [Traceability](docs/RASTREABILIDADE.md) ·
[Previous validation](docs/VALIDACAO_CONSOLIDACAO_2026-11-17.md)
