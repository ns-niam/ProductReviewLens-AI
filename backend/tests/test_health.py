from pathlib import Path

from fastapi.testclient import TestClient

from app.core.config import CLASSIFICATION_LABELS, Settings
from app.main import create_app
from app.services.classifier import ReviewClassifier


class StubClassifier(ReviewClassifier):
    def __init__(self) -> None:
        self.device = "cpu"


def make_settings() -> Settings:
    return Settings(
        _env_file=None,
        model_path=Path("models/distilbert/seed_123"),
        model_device="cpu",
        cors_origins=[],
    )


def test_root_endpoint_returns_api_information() -> None:
    classifier = StubClassifier()
    app = create_app(
        make_settings(),
        classifier_loader=lambda _: classifier,
    )

    with TestClient(app) as client:
        response = client.get("/")

    assert response.status_code == 200
    assert response.json() == {
        "name": "ProductReviewLens AI",
        "version": "1.0.0",
        "docs_url": "/docs",
        "health_url": "/health",
        "prediction_url": "/api/v1/predict",
    }


def test_health_reports_model_status_and_lifespan_loads_once() -> None:
    classifier = StubClassifier()
    load_count = 0

    def loader(_: Settings) -> ReviewClassifier:
        nonlocal load_count
        load_count += 1
        return classifier

    app = create_app(make_settings(), classifier_loader=loader)

    with TestClient(app) as client:
        first_response = client.get("/health")
        second_response = client.get("/health")

    assert load_count == 1
    assert first_response.status_code == 200
    assert second_response.status_code == 200
    assert first_response.json() == {
        "status": "ready",
        "model_loaded": True,
        "model_device": "cpu",
        "model_labels": list(CLASSIFICATION_LABELS),
    }
