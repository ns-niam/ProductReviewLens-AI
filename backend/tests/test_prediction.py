from pathlib import Path
from types import SimpleNamespace
from typing import cast

import pytest
import torch
from fastapi.testclient import TestClient
from transformers import PreTrainedModel, PreTrainedTokenizerBase

from app.core.config import CLASSIFICATION_LABELS, MAX_BATCH_SIZE, Settings
from app.main import create_app
from app.schemas.review import (
    PredictionProbabilities,
    PredictionResponse,
)
from app.services.classifier import ReviewClassifier


def make_prediction() -> PredictionResponse:
    return PredictionResponse(
        category=CLASSIFICATION_LABELS[0],
        confidence=0.7,
        probabilities=PredictionProbabilities(
            **{
                "App Features & Usability": 0.7,
                "Pricing & Access": 0.1,
                "Response Quality": 0.1,
                "Technical Reliability": 0.1,
            }
        ),
    )


class StubClassifier(ReviewClassifier):
    def __init__(self) -> None:
        self.device = torch.device("cpu")
        self.calls: list[list[str]] = []

    def predict_many(self, texts: list[str]) -> list[PredictionResponse]:
        self.calls.append(texts)
        return [make_prediction() for _ in texts]


class FakeTokenizer:
    def __init__(self) -> None:
        self.options: dict[str, object] = {}

    def __call__(
        self,
        texts: list[str],
        **kwargs: object,
    ) -> dict[str, torch.Tensor]:
        self.options = kwargs
        return {
            "input_ids": torch.ones((len(texts), 4), dtype=torch.long),
            "attention_mask": torch.ones((len(texts), 4), dtype=torch.long),
        }


class FakeModel:
    def __init__(self) -> None:
        self.config = SimpleNamespace(
            id2label=dict(enumerate(CLASSIFICATION_LABELS))
        )
        self.device = torch.device("cpu")
        self.eval_called = False
        self.inference_mode_seen = False
        self.call_count = 0

    def to(self, device: torch.device) -> "FakeModel":
        self.device = device
        return self

    def eval(self) -> "FakeModel":
        self.eval_called = True
        return self

    def __call__(self, **inputs: torch.Tensor) -> SimpleNamespace:
        self.call_count += 1
        self.inference_mode_seen = torch.is_inference_mode_enabled()
        batch_size = inputs["input_ids"].shape[0]
        logits = torch.tensor([[2.0, 1.0, 0.0, -1.0]]).repeat(
            batch_size,
            1,
        )
        return SimpleNamespace(logits=logits)


def make_client(classifier: ReviewClassifier) -> TestClient:
    settings = Settings(
        _env_file=None,
        model_path=Path("models/distilbert/seed_123"),
        model_device="cpu",
        cors_origins=[],
    )
    app = create_app(
        settings,
        classifier_loader=lambda _: classifier,
    )
    return TestClient(app)


def test_single_prediction_returns_all_probabilities() -> None:
    classifier = StubClassifier()

    with make_client(classifier) as client:
        response = client.post(
            "/api/v1/predict",
            json={"text": "The application is easy to use."},
        )

    assert response.status_code == 200
    body = response.json()
    assert body["category"] == CLASSIFICATION_LABELS[0]
    assert set(body["probabilities"]) == set(CLASSIFICATION_LABELS)
    assert sum(body["probabilities"].values()) == pytest.approx(1.0)
    assert body["confidence"] == body["probabilities"][body["category"]]


def test_single_prediction_rejects_empty_review() -> None:
    classifier = StubClassifier()

    with make_client(classifier) as client:
        response = client.post(
            "/api/v1/predict",
            json={"text": "   "},
        )

    assert response.status_code == 422


def test_batch_prediction_uses_one_classifier_call() -> None:
    classifier = StubClassifier()
    reviews = ["first review", "second review"]

    with make_client(classifier) as client:
        response = client.post(
            "/api/v1/predict/batch",
            json={"reviews": reviews},
        )

    assert response.status_code == 200
    assert len(response.json()["predictions"]) == len(reviews)
    assert classifier.calls == [reviews]


def test_batch_prediction_rejects_batch_over_limit() -> None:
    classifier = StubClassifier()

    with make_client(classifier) as client:
        response = client.post(
            "/api/v1/predict/batch",
            json={"reviews": ["review"] * (MAX_BATCH_SIZE + 1)},
        )

    assert response.status_code == 422


def test_classifier_uses_truncation_and_one_batched_inference() -> None:
    tokenizer = FakeTokenizer()
    model = FakeModel()
    classifier = ReviewClassifier(
        tokenizer=cast(PreTrainedTokenizerBase, tokenizer),
        model=cast(PreTrainedModel, model),
        device=torch.device("cpu"),
        max_length=200,
    )

    predictions = classifier.predict_many(["first", "second"])

    assert len(predictions) == 2
    assert tokenizer.options == {
        "padding": True,
        "truncation": True,
        "max_length": 200,
        "return_tensors": "pt",
    }
    assert model.eval_called
    assert model.inference_mode_seen
    assert model.call_count == 1
    assert all(
        prediction.category == CLASSIFICATION_LABELS[0]
        for prediction in predictions
    )
