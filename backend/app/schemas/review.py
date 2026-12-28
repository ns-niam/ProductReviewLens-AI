from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator,
)

from app.core.config import (
    Category,
    MAX_BATCH_SIZE,
    MAX_INPUT_CHARACTERS,
)


class StrictSchema(BaseModel):
    model_config = ConfigDict(
        strict=True,
        extra="forbid",
    )


class ReviewRequest(StrictSchema):
    text: str = Field(min_length=1, max_length=MAX_INPUT_CHARACTERS)

    @field_validator("text", mode="before")
    @classmethod
    def normalize_text(cls, value: object) -> object:
        if isinstance(value, str):
            return value.strip()
        return value

    @field_validator("text", mode="after")
    @classmethod
    def validate_text(cls, value: str) -> str:
        if not value:
            raise ValueError("Review text must not be empty")
        return value


class BatchReviewRequest(StrictSchema):
    reviews: list[str] = Field(min_length=1, max_length=MAX_BATCH_SIZE)

    @field_validator("reviews")
    @classmethod
    def validate_reviews(cls, value: list[str]) -> list[str]:
        normalized: list[str] = []

        for review in value:
            review = review.strip()

            if not review:
                raise ValueError("Review text must not be empty")
            if len(review) > MAX_INPUT_CHARACTERS:
                raise ValueError(
                    f"Review text must not exceed "
                    f"{MAX_INPUT_CHARACTERS} characters"
                )

            normalized.append(review)

        return normalized


class PredictionProbabilities(StrictSchema):
    app_features_usability: float = Field(
        ge=0.0,
        le=1.0,
        allow_inf_nan=False,
        alias="App Features & Usability",
    )
    pricing_access: float = Field(
        ge=0.0,
        le=1.0,
        allow_inf_nan=False,
        alias="Pricing & Access",
    )
    response_quality: float = Field(
        ge=0.0,
        le=1.0,
        allow_inf_nan=False,
        alias="Response Quality",
    )
    technical_reliability: float = Field(
        ge=0.0,
        le=1.0,
        allow_inf_nan=False,
        alias="Technical Reliability",
    )

    model_config = ConfigDict(
        strict=True,
        extra="forbid",
        populate_by_name=True,
    )

    @model_validator(mode="after")
    def validate_probability_sum(self) -> "PredictionProbabilities":
        total = (
            self.app_features_usability
            + self.pricing_access
            + self.response_quality
            + self.technical_reliability
        )

        if abs(total - 1.0) > 1e-6:
            raise ValueError("Probabilities must sum to approximately 1.0")

        return self


class PredictionResponse(StrictSchema):
    category: Category
    confidence: float = Field(ge=0.0, le=1.0, allow_inf_nan=False)
    probabilities: PredictionProbabilities

    @model_validator(mode="after")
    def validate_confidence(self) -> "PredictionResponse":
        probabilities = self.probabilities.model_dump(by_alias=True)

        if abs(probabilities[self.category] - self.confidence) > 1e-6:
            raise ValueError("Confidence must match the predicted category probability")

        return self


class BatchPredictionResponse(StrictSchema):
    predictions: list[PredictionResponse] = Field(min_length=1)


class ApiInfoResponse(StrictSchema):
    name: str
    version: str
    docs_url: str
    health_url: str
    prediction_url: str


class HealthResponse(StrictSchema):
    status: Literal["ready"]
    model_loaded: bool
    model_device: str
    model_labels: tuple[Category, ...]
