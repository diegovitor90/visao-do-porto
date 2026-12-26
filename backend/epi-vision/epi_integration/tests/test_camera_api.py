"""Contrato da ponte da câmera (pipeline falso; não precisa de YOLO nem dos serviços)."""
import base64
from types import SimpleNamespace

import cv2
import numpy as np
from fastapi.testclient import TestClient

from app.camera_api import create_app
from app.camera_config import CameraPipelineSettings
from app.camera_pipeline import PersonPipelineResult


def make_client(vision_status="ONLINE", identity_status="MATCHED"):
    person = PersonPipelineResult("TRACK-1", "FUNC-000001", identity_status, 0.9, False,
                                  {"helmet": {"status": "MISSING", "confidence": 0.8}}, "NON_COMPLIANT",
                                  [{"action": "CREATED", "incident_id": "INC-000001"}])
    pipeline = SimpleNamespace(process_frame=lambda _c, _i: [person],
                               status=SimpleNamespace(snapshot=lambda: {"vision": vision_status}))
    vision = SimpleNamespace(last={"persons": [{"person_track_id": "TRACK-1", "person_bbox": [1, 2, 3, 4], "detections": []}]})
    return TestClient(create_app(CameraPipelineSettings(area="PATIO_CARGA"), pipeline, vision))


def image_b64():
    ok, buf = cv2.imencode(".jpg", np.zeros((40, 60, 3), np.uint8))
    assert ok
    return base64.b64encode(buf.tobytes()).decode()


def test_frame_returns_box_ppe_and_incident():
    r = make_client().post("/api/v1/frames", json={"camera_id": "WEBCAM-01", "image_base64": image_b64()})
    assert r.status_code == 200
    body = r.json()
    assert (body["width"], body["height"], body["area"]) == (60, 40, "PATIO_CARGA")
    person = body["persons"][0]
    assert person["bbox"] == [1, 2, 3, 4]
    assert person["ppe"]["helmet"]["status"] == "MISSING"
    assert person["incidents"][0]["incident_id"] == "INC-000001"


def test_unconfirmed_identity_is_never_shown():
    r = make_client(identity_status="LOW_CONFIDENCE").post("/api/v1/frames", json={"camera_id": "W", "image_base64": image_b64()})
    assert r.json()["persons"][0]["employee_id"] is None


def test_invalid_image_and_camera_id_are_rejected():
    c = make_client()
    assert c.post("/api/v1/frames", json={"camera_id": "W", "image_base64": "isto-nao-e-imagem"}).status_code == 422
    assert c.post("/api/v1/frames", json={"camera_id": "../x", "image_base64": image_b64()}).status_code == 422


def test_detector_down_is_an_error_not_an_empty_scene():
    r = make_client(vision_status="ERROR").post("/api/v1/frames", json={"camera_id": "W", "image_base64": image_b64()})
    assert r.status_code == 503
