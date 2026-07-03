"""
Test WebSocket /ws (deteksi live per-frame).

Model di-mock supaya deterministik & tanpa bobot asli. Menutup gap: sebelumnya
endpoint /ws tidak punya test sama sekali.
"""

from fastapi.testclient import TestClient
from PIL import UnidentifiedImageError

import main

client = TestClient(main.app)


def test_ws_predicts_frame(monkeypatch):
    monkeypatch.setattr(
        main,
        "predict",
        lambda b: {"label": "Positive", "confidence": 88.0, "gradcam": b"\xff\xd8\xff"},
    )
    with client.websocket_connect("/ws") as ws:
        ws.send_bytes(b"fake-jpeg-frame")
        data = ws.receive_json()
    assert data["label"] == "Positive"
    assert data["confidence"] == 88.0
    assert isinstance(data["gradcam"], str)


def test_ws_oversized_frame_rejected(monkeypatch):
    # Batas kecil supaya frame apa pun melewatinya.
    monkeypatch.setattr(main, "MAX_WS_FRAME_SIZE", 4)
    with client.websocket_connect("/ws") as ws:
        ws.send_bytes(b"0123456789")  # > 4 byte
        data = ws.receive_json()
    assert "error" in data


def test_ws_invalid_frame_reports_error(monkeypatch):
    def boom(_b):
        raise UnidentifiedImageError("bad")

    monkeypatch.setattr(main, "predict", boom)
    with client.websocket_connect("/ws") as ws:
        ws.send_bytes(b"not-an-image")
        data = ws.receive_json()
    assert "error" in data
