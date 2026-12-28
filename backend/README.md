# ProductReviewLens AI Backend

FastAPI inference service for the existing fine-tuned DistilBERT checkpoint at
`models/distilbert/seed_123/`. The backend loads the saved checkpoint for
inference only. It does not train the model or alter its weights.

## Requirements

- Python 3.11 or newer
- The model checkpoint files in `models/distilbert/seed_123/`
- CPU, or CUDA with a compatible PyTorch installation

## Local setup

Run these commands from the repository root:

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements.txt
cp backend/.env.example .env
```

On Windows PowerShell, activate the environment with:

```powershell
.venv\Scripts\Activate.ps1
```

The default checkpoint path is resolved relative to the repository root rather
than the shell's current directory.

## Start the API

From the repository root:

```bash
python -m uvicorn app.main:app --app-dir backend --host 0.0.0.0 --port 8000
```

Interactive API documentation is available at `http://localhost:8000/docs`.

## Configuration

The service reads environment variables and the repository-root `.env` file.
`backend/.env.example` contains the available settings and defaults. CORS list
settings must use JSON array syntax.

| Variable | Description |
|---|---|
| `MODEL_PATH` | Model checkpoint path; relative paths resolve from the repository root. |
| `MODEL_DEVICE` | `auto`, `cpu`, or `cuda`. `auto` selects CUDA when available. |
| `MAX_SEQUENCE_LENGTH` | Tokenizer maximum sequence length, from 1 through 200. |
| `BATCH_SIZE_LIMIT` | Maximum batch size, from 1 through 32. |
| `CORS_ORIGINS` | JSON array of allowed origins. |
| `CORS_ALLOW_CREDENTIALS` | Whether CORS credentials are allowed. |
| `LOG_LEVEL` | `DEBUG`, `INFO`, `WARNING`, `ERROR`, or `CRITICAL`. |
| `HOST` / `PORT` | Suggested server bind address and port. |

Each review is limited to 10,000 input characters. Tokenization truncates
sequences to `MAX_SEQUENCE_LENGTH`, whose hard maximum is 200 tokens. Batch
inference tokenizes the reviews together and calls the model once per request.

## Endpoints

### `GET /`

Returns API name, version, documentation URL, health URL, and prediction URL.

### `GET /health`

Returns `200` when the model has loaded, including the selected device and
classification labels. Returns `503` if the model is unavailable.

### `POST /api/v1/predict`

Request:

```json
{
  "text": "The app is easy to navigate."
}
```

Response shape:

```json
{
  "category": "App Features & Usability",
  "confidence": 0.72,
  "probabilities": {
    "App Features & Usability": 0.72,
    "Pricing & Access": 0.08,
    "Response Quality": 0.12,
    "Technical Reliability": 0.08
  }
}
```

The numeric values only illustrate the response shape; they are not model
results.

### `POST /api/v1/predict/batch`

Request:

```json
{
  "reviews": [
    "The app is easy to navigate.",
    "The subscription is too expensive."
  ]
}
```

Response shape:

```json
{
  "predictions": [
    {
      "category": "App Features & Usability",
      "confidence": 0.72,
      "probabilities": {
        "App Features & Usability": 0.72,
        "Pricing & Access": 0.08,
        "Response Quality": 0.12,
        "Technical Reliability": 0.08
      }
    }
  ]
}
```

The numeric values are illustrative only. Batch requests accept between 1 and
32 reviews, subject to the configured batch limit.

Invalid request bodies return HTTP `422`. An unavailable model returns HTTP
`503`. Unexpected server errors return HTTP `500` without exposing internal
exception details.

## Run tests

From the repository root:

```bash
PYTHONPATH=backend python -m pytest backend/tests
```

The API tests use a stub classifier. The inference service test uses a fake
tokenizer and model, so the test suite does not load the saved checkpoint.

## CPU Docker image

Build from the repository root so Docker can access both `backend/` and the
checkpoint:

```bash
docker build -f backend/Dockerfile -t productreviewlens-api .
```

Run the container:

```bash
docker run --rm -p 8000:8000 productreviewlens-api
```

The image installs CPU PyTorch and includes the existing checkpoint.
