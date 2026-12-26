"""Entrada do uvicorn: `uvicorn app.camera_main:app --port 8007`."""
from app.camera_api import create_app

app = create_app()
