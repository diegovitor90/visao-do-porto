"""Ponte da câmera para o front: recebe um quadro do navegador e devolve o resultado.

É o `run_camera_demo.py` sem a janela: quem captura e desenha é o front. Nenhuma regra mora
aqui; identidade, fusão, regras e incidentes continuam nos serviços, via `RealCameraPipeline`.
O quadro é processado em memória e não é gravado.
"""
from __future__ import annotations

import base64
import binascii
import threading
from typing import Any, Optional

import cv2
import numpy as np
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from app.camera_config import CameraPipelineSettings, resolve_camera_visibility
from app.camera_pipeline import RealCameraPipeline
from app.clients import FusionClient, IncidentClient, RulesClient, VisionClient
from app.identity_client import IdentityClient

MAX_BASE64 = 4_000_000


class FrameIn(BaseModel):
    camera_id: str = Field(pattern=r"^[A-Za-z0-9_-]{1,64}$")
    image_base64: str = Field(min_length=1, max_length=MAX_BASE64)


class RecordingVision:
    """Guarda a última resposta da visão, para o front poder desenhar as caixas."""

    def __init__(self, client: Any) -> None:
        self._client = client
        self.last: dict = {}

    def process_frame_image(self, camera_id: str, image: Any) -> dict:
        self.last = {}
        self.last = self._client.process_frame_image(camera_id, image)
        return self.last


def decode_image(image_base64: str) -> Any:
    try:
        raw = base64.b64decode(image_base64, validate=True)
    except (binascii.Error, ValueError) as exc:
        raise HTTPException(status_code=422, detail="Imagem inválida.") from exc
    image = cv2.imdecode(np.frombuffer(raw, np.uint8), cv2.IMREAD_COLOR) if raw else None
    if image is None:
        raise HTTPException(status_code=422, detail="Imagem inválida.")
    return image


def build_pipeline(s: CameraPipelineSettings) -> tuple[RealCameraPipeline, RecordingVision]:
    # A primeira inferência do YOLO é lenta (carrega o modelo): tolera mais que os 5 s padrão.
    vision = RecordingVision(VisionClient(s.vision_url, timeout=30.0))
    seed = None if s.face_recognition else s.demo_employee_seed
    pipeline = RealCameraPipeline(
        vision, IdentityClient(s.identity_url), FusionClient(s.fusion_url), RulesClient(s.rules_url),
        IncidentClient(s.incident_url, service_key=s.incident_service_key or None),
        process_every_n_frames=1,  # quem dita o ritmo é o front
        area=s.area, operation=s.operation, role=s.role,
        identity_seed_provider=lambda _camera, _track: seed,
        camera_visibility=resolve_camera_visibility(s.blind_regions),
        use_real_images=True,
        single_identity_per_frame=bool(seed),
        send_evidence=s.send_evidence,
        face_recognition=s.face_recognition,
        face_matched_ttl_seconds=s.face_matched_ttl_seconds,
        face_retry_seconds=s.face_retry_seconds,
    )
    return pipeline, vision


def create_app(settings: Optional[CameraPipelineSettings] = None, pipeline: Any = None, vision: Any = None) -> FastAPI:
    s = settings or CameraPipelineSettings()
    if pipeline is None:
        pipeline, vision = build_pipeline(s)
    lock = threading.Lock()  # o pipeline guarda estado: um quadro por vez
    app = FastAPI(title="EPI Vision - câmera do front")

    @app.get("/health")
    @app.get("/api/v1/health")
    def health() -> dict:
        return {"status": "ok"}

    @app.post("/api/v1/frames")
    def process_frame(body: FrameIn) -> dict:
        image = decode_image(body.image_base64)
        with lock:
            results = pipeline.process_frame(body.camera_id, image)
            services = pipeline.status.snapshot()
            boxes = {p["person_track_id"]: p for p in vision.last.get("persons", [])}
        if services.get("vision") == "ERROR":
            raise HTTPException(status_code=503, detail="O detector de EPI (epi_ppe) não respondeu.")
        height, width = image.shape[:2]
        return {
            "camera_id": body.camera_id, "area": s.area, "width": width, "height": height,
            "demo_identity": bool(s.demo_employee_seed) and not s.face_recognition,
            "services": services,
            "persons": [{
                "track_id": r.person_track_id,
                "employee_id": r.employee_id if r.identity_status == "MATCHED" else None,
                "bbox": boxes.get(r.person_track_id, {}).get("person_bbox"),
                "detections": boxes.get(r.person_track_id, {}).get("detections", []),
                "ppe": r.ppe,
                "overall_status": r.overall_status,
                "incidents": r.incident_actions,
            } for r in results],
        }

    return app
