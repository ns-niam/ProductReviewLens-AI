import math
from pathlib import Path
from typing import Sequence

import torch
from transformers import (
    AutoModelForSequenceClassification,
    AutoTokenizer,
    PreTrainedModel,
    PreTrainedTokenizerBase,
)

from app.core.config import CLASSIFICATION_LABELS, Category, MAX_SEQUENCE_LENGTH
from app.schemas.review import PredictionProbabilities, PredictionResponse


class ReviewClassifier:
    labels = CLASSIFICATION_LABELS

    def __init__(
        self,
        tokenizer: PreTrainedTokenizerBase,
        model: PreTrainedModel,
        device: torch.device,
        max_length: int = MAX_SEQUENCE_LENGTH,
    ) -> None:
        if not 1 <= max_length <= MAX_SEQUENCE_LENGTH:
            raise ValueError(
                f"max_length must be between 1 and {MAX_SEQUENCE_LENGTH}"
            )

        self.tokenizer = tokenizer
        self.model = model.to(device)
        self.model.eval()
        self.device = device
        self.max_length = max_length

    @classmethod
    def from_pretrained(
        cls,
        model_path: Path,
        device_preference: str = "auto",
        max_length: int = MAX_SEQUENCE_LENGTH,
    ) -> "ReviewClassifier":
        resolved_path = model_path.resolve()
        if not resolved_path.is_dir():
            raise FileNotFoundError(
                f"Model checkpoint directory does not exist: {resolved_path}"
            )

        device = cls._select_device(device_preference)
        tokenizer = AutoTokenizer.from_pretrained(
            resolved_path,
            local_files_only=True,
            use_fast=True,
        )
        model = AutoModelForSequenceClassification.from_pretrained(
            resolved_path,
            local_files_only=True,
        )

        model_labels = cls._read_model_labels(model)
        if model_labels != CLASSIFICATION_LABELS:
            raise ValueError(
                "Checkpoint label mapping does not match the required "
                "classification label order"
            )

        return cls(
            tokenizer=tokenizer,
            model=model,
            device=device,
            max_length=max_length,
        )

    @staticmethod
    def _select_device(device_preference: str) -> torch.device:
        if device_preference == "auto":
            return torch.device(
                "cuda" if torch.cuda.is_available() else "cpu"
            )
        if device_preference == "cuda" and not torch.cuda.is_available():
            raise RuntimeError("CUDA was requested but is not available")
        if device_preference not in {"cpu", "cuda"}:
            raise ValueError(f"Unsupported model device: {device_preference}")
        return torch.device(device_preference)

    @staticmethod
    def _read_model_labels(model: PreTrainedModel) -> tuple[str, ...]:
        id_to_label = model.config.id2label
        labels: list[str] = []

        for index in range(len(CLASSIFICATION_LABELS)):
            label = id_to_label.get(index, id_to_label.get(str(index)))
            if not isinstance(label, str):
                raise ValueError(
                    f"Checkpoint is missing a valid label for class index {index}"
                )
            labels.append(label)

        return tuple(labels)

    def predict(self, text: str) -> PredictionResponse:
        return self.predict_many([text])[0]

    def predict_many(
        self,
        texts: Sequence[str],
    ) -> list[PredictionResponse]:
        if not texts:
            raise ValueError("At least one review is required")

        normalized_texts = [text.strip() for text in texts]
        if any(not text for text in normalized_texts):
            raise ValueError("Review text must not be empty")

        encoded = self.tokenizer(
            normalized_texts,
            padding=True,
            truncation=True,
            max_length=self.max_length,
            return_tensors="pt",
        )
        model_inputs = {
            key: value.to(self.device)
            for key, value in encoded.items()
        }

        with torch.inference_mode():
            outputs = self.model(**model_inputs)
            probabilities = torch.softmax(outputs.logits, dim=-1)

        if probabilities.ndim != 2 or probabilities.shape[1] != len(self.labels):
            raise RuntimeError(
                "Model output does not contain exactly four class probabilities"
            )

        probability_rows = probabilities.cpu().tolist()
        if len(probability_rows) != len(normalized_texts):
            raise RuntimeError(
                "Model output count does not match the number of reviews"
            )

        results: list[PredictionResponse] = []
        for row in probability_rows:
            class_probabilities = [float(value) for value in row]
            if not all(math.isfinite(value) for value in class_probabilities):
                raise RuntimeError("Model produced non-finite probabilities")

            predicted_index = max(
                range(len(class_probabilities)),
                key=class_probabilities.__getitem__,
            )
            category: Category = self.labels[predicted_index]
            probability_fields = dict(
                zip(self.labels, class_probabilities, strict=True)
            )

            results.append(
                PredictionResponse(
                    category=category,
                    confidence=class_probabilities[predicted_index],
                    probabilities=PredictionProbabilities.model_validate(
                        probability_fields
                    ),
                )
            )

        return results
