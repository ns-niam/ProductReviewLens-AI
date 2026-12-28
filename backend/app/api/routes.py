import logging

from fastapi import APIRouter, Depends, HTTPException, Request
from starlette.concurrency import run_in_threadpool

from app.core.config import Settings
from app.schemas.review import (
    BatchPredictionResponse,
    BatchReviewRequest,
    PredictionResponse,
    ReviewRequest,
)
from app.services.classifier import ReviewClassifier


logger = logging.getLogger(__name__)
router = APIRouter()


def get_classifier(request: Request) -> ReviewClassifier:
    classifier = getattr(request.app.state, "classifier", None)
    if classifier is None:
        raise HTTPException(
            status_code=503,
            detail="The classification model is not ready",
        )
    return classifier


def get_app_settings(request: Request) -> Settings:
    return request.app.state.settings


@router.post("/predict", response_model=PredictionResponse)
async def predict_review(
    payload: ReviewRequest,
    request: Request,
    classifier: ReviewClassifier = Depends(get_classifier),
) -> PredictionResponse:
    prediction = await run_in_threadpool(classifier.predict, payload.text)
    logger.info(
        "prediction_completed",
        extra={"category": prediction.category},
    )
    return prediction


@router.post("/predict/batch", response_model=BatchPredictionResponse)
async def predict_reviews(
    payload: BatchReviewRequest,
    settings: Settings = Depends(get_app_settings),
    classifier: ReviewClassifier = Depends(get_classifier),
) -> BatchPredictionResponse:
    if len(payload.reviews) > settings.batch_size_limit:
        raise HTTPException(
            status_code=422,
            detail=(
                "Batch size exceeds the configured limit of "
                f"{settings.batch_size_limit}"
            ),
        )

    predictions = await run_in_threadpool(
        classifier.predict_many,
        payload.reviews,
    )
    logger.info(
        "batch_prediction_completed",
        extra={"review_count": len(predictions)},
    )
    return BatchPredictionResponse(predictions=predictions)
