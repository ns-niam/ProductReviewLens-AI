export const CATEGORIES = [
  "App Features & Usability",
  "Pricing & Access",
  "Response Quality",
  "Technical Reliability",
] as const;

export type Category = (typeof CATEGORIES)[number];
export type CategoryProbabilities = Record<Category, number>;

export interface PredictionResponse {
  category: Category;
  confidence: number;
  probabilities: CategoryProbabilities;
}

export interface BatchPredictionResponse {
  predictions: PredictionResponse[];
}

export interface HealthResponse {
  status: "ready";
  model_loaded: boolean;
  model_device: string;
  model_labels: Category[];
}

export interface PredictionRecord {
  id: string;
  review: string;
  createdAt: string;
  prediction: PredictionResponse;
}

export const MAX_REVIEW_CHARACTERS = 10_000;
export const MAX_BATCH_REVIEWS = 32;
export const MAX_HISTORY_RECORDS = 500;
