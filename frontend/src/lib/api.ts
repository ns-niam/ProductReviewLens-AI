import {
  CATEGORIES,
  type BatchPredictionResponse,
  type Category,
  type CategoryProbabilities,
  type HealthResponse,
  type PredictionResponse,
} from "@/lib/types";

export const API_BASE_URL = "/api/backend";
export const API_TARGET_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"
).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiError";
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCategory(value: unknown): value is Category {
  return (
    typeof value === "string" &&
    CATEGORIES.includes(value as Category)
  );
}

export function parsePrediction(value: unknown): PredictionResponse {
  if (!isObject(value) || !isCategory(value.category)) {
    throw new ApiError("Backend returned an invalid prediction.");
  }

  if (
    typeof value.confidence !== "number" ||
    !Number.isFinite(value.confidence) ||
    value.confidence < 0 ||
    value.confidence > 1 ||
    !isObject(value.probabilities)
  ) {
    throw new ApiError("Backend returned invalid prediction values.");
  }

  const rawProbabilities = value.probabilities;
  const probabilities: CategoryProbabilities = {
    "App Features & Usability": 0,
    "Pricing & Access": 0,
    "Response Quality": 0,
    "Technical Reliability": 0,
  };

  for (const category of CATEGORIES) {
    const probability = rawProbabilities[category];

    if (
      typeof probability !== "number" ||
      !Number.isFinite(probability) ||
      probability < 0 ||
      probability > 1
    ) {
      throw new ApiError("Backend returned invalid class probabilities.");
    }

    probabilities[category] = probability;
  }

  const probabilityTotal = CATEGORIES.reduce(
    (total, category) => total + probabilities[category],
    0,
  );

  if (Math.abs(probabilityTotal - 1) > 1e-6) {
    throw new ApiError("Backend probabilities do not sum to 1.");
  }

  if (Math.abs(probabilities[value.category] - value.confidence) > 1e-6) {
    throw new ApiError("Backend confidence does not match its prediction.");
  }

  return {
    category: value.category,
    confidence: value.confidence,
    probabilities,
  };
}

function parseBatchPrediction(value: unknown): BatchPredictionResponse {
  if (
    !isObject(value) ||
    !Array.isArray(value.predictions) ||
    value.predictions.length === 0
  ) {
    throw new ApiError("Backend returned an invalid batch response.");
  }

  return {
    predictions: value.predictions.map(parsePrediction),
  };
}

function parseHealth(value: unknown): HealthResponse {
  if (!isObject(value) || !Array.isArray(value.model_labels)) {
    throw new ApiError("Backend returned an invalid health response.");
  }

  const labels = value.model_labels;
  if (
    value.status !== "ready" ||
    value.model_loaded !== true ||
    typeof value.model_device !== "string" ||
    labels.length !== CATEGORIES.length ||
    !labels.every((label): label is Category => isCategory(label)) ||
    !CATEGORIES.every((category, index) => labels[index] === category)
  ) {
    throw new ApiError("Backend returned an invalid health response.");
  }

  return {
    status: "ready",
    model_loaded: true,
    model_device: value.model_device,
    model_labels: labels,
  };
}

function errorMessage(body: unknown, status: number): string {
  if (isObject(body)) {
    const detail = body.detail;

    if (typeof detail === "string") {
      return detail;
    }

    if (Array.isArray(detail)) {
      const messages = detail
        .map((item) =>
          isObject(item) && typeof item.msg === "string" ? item.msg : null,
        )
        .filter((message): message is string => message !== null);

      if (messages.length > 0) {
        return messages.join("; ");
      }
    }
  }

  return `Backend request failed with HTTP ${status}.`;
}

async function requestJson<T>(
  path: string,
  init: RequestInit,
  parse: (value: unknown) => T,
): Promise<T> {
  let response: Response;
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers,
      cache: "no-store",
    });
  } catch {
    throw new ApiError(
      `Cannot connect to the backend at ${API_TARGET_URL}. Check that the API is running.`,
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    throw new ApiError(errorMessage(body, response.status));
  }

  return parse(body);
}

export function predictReview(text: string): Promise<PredictionResponse> {
  return requestJson(
    "/api/v1/predict",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    },
    parsePrediction,
  );
}

export function predictBatch(
  reviews: string[],
): Promise<BatchPredictionResponse> {
  return requestJson(
    "/api/v1/predict/batch",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reviews }),
    },
    parseBatchPrediction,
  );
}

export function checkBackendHealth(): Promise<HealthResponse> {
  return requestJson("/health", { method: "GET" }, parseHealth);
}
