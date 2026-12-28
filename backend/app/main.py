import logging
from collections.abc import Callable
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes import get_classifier, router
from app.core.config import Settings, get_settings
from app.core.logging import configure_logging
from app.schemas.review import ApiInfoResponse, HealthResponse
from app.services.classifier import ReviewClassifier


logger = logging.getLogger(__name__)
ClassifierLoader = Callable[[Settings], ReviewClassifier]


def load_classifier(settings: Settings) -> ReviewClassifier:
    return ReviewClassifier.from_pretrained(
        model_path=settings.model_path,
        device_preference=settings.model_device,
        max_length=settings.max_sequence_length,
    )


def create_app(
    settings: Settings | None = None,
    classifier_loader: ClassifierLoader | None = None,
) -> FastAPI:
    app_settings = settings or get_settings()
    loader = classifier_loader or load_classifier

    @asynccontextmanager
    async def lifespan(application: FastAPI):
        configure_logging(app_settings.log_level)
        logger.info(
            "model_loading_started",
            extra={"model_path": str(app_settings.model_path)},
        )

        try:
            classifier = loader(app_settings)
        except Exception:
            logger.exception("model_loading_failed")
            raise

        application.state.classifier = classifier
        logger.info(
            "model_loading_completed",
            extra={"device": str(classifier.device)},
        )

        yield

        application.state.classifier = None
        logger.info("application_shutdown_completed")

    application = FastAPI(
        title=app_settings.app_name,
        version=app_settings.app_version,
        lifespan=lifespan,
    )
    application.state.settings = app_settings
    application.add_middleware(
        CORSMiddleware,
        allow_origins=app_settings.cors_origins,
        allow_credentials=app_settings.cors_allow_credentials,
        allow_methods=app_settings.cors_allow_methods,
        allow_headers=app_settings.cors_allow_headers,
    )
    application.include_router(
        router,
        prefix=app_settings.api_v1_prefix,
    )

    @application.exception_handler(RequestValidationError)
    async def request_validation_error_handler(
        request: Request,
        error: RequestValidationError,
    ) -> JSONResponse:
        errors = [
            {
                "loc": item["loc"],
                "msg": item["msg"],
                "type": item["type"],
            }
            for item in error.errors()
        ]
        logger.warning(
            "request_validation_failed",
            extra={"path": request.url.path, "error_count": len(errors)},
        )
        return JSONResponse(
            status_code=422,
            content={"detail": errors},
        )

    @application.exception_handler(Exception)
    async def unexpected_error_handler(
        request: Request,
        error: Exception,
    ) -> JSONResponse:
        logger.exception(
            "unhandled_request_error",
            extra={"path": request.url.path},
        )
        return JSONResponse(
            status_code=500,
            content={"detail": "Internal server error"},
        )

    @application.get("/", response_model=ApiInfoResponse)
    async def root() -> ApiInfoResponse:
        return ApiInfoResponse(
            name=app_settings.app_name,
            version=app_settings.app_version,
            docs_url="/docs",
            health_url="/health",
            prediction_url=f"{app_settings.api_v1_prefix}/predict",
        )

    @application.get("/health", response_model=HealthResponse)
    async def health(request: Request) -> HealthResponse:
        try:
            classifier = get_classifier(request)
        except HTTPException as error:
            raise error

        return HealthResponse(
            status="ready",
            model_loaded=True,
            model_device=str(classifier.device),
            model_labels=classifier.labels,
        )

    return application


app = create_app()
