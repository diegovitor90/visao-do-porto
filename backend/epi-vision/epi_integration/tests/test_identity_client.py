"""O token do Identity vence em 30 min; a ponte da câmera fica ligada por horas."""
from datetime import datetime, timedelta, timezone

import httpx
import jwt

from app import identity_client
from app.identity_client import IdentityClient


def test_token_is_renewed_on_every_call(monkeypatch):
    sent = []

    def handler(request):
        sent.append(request.headers["Authorization"].removeprefix("Bearer "))
        return httpx.Response(200, json={})

    client = IdentityClient("http://identity")
    client._client._transport = httpx.MockTransport(handler)
    client.match("CAM", "FUNC-000001")

    later = datetime.now(timezone.utc) + timedelta(hours=2)

    class FakeDatetime(datetime):
        @classmethod
        def now(cls, tz=None):
            return later

    monkeypatch.setattr(identity_client, "datetime", FakeDatetime)
    client.match("CAM", "FUNC-000001")

    def exp(token):
        return jwt.decode(token, options={"verify_signature": False})["exp"]

    assert exp(sent[1]) > later.timestamp() > exp(sent[0])
