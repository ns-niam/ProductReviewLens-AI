"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle, RotateCcw, Sparkles } from "lucide-react";

import { RecentConfidenceChart } from "@/components/charts";
import {
  CategoryBadge,
  ErrorNotice,
  PageHeading,
  Panel,
} from "@/components/ui";
import { predictReview } from "@/lib/api";
import { useHistory } from "@/lib/history-context";
import {
  CATEGORIES,
  MAX_REVIEW_CHARACTERS,
  type PredictionResponse,
} from "@/lib/types";

export default function AnalyzePage() {
  const { records, ready, addPredictions } = useHistory();
  const [text, setText] = useState("");
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const review = text.trim();

    if (!review) {
      setError("Enter a review before submitting.");
      return;
    }
    if (review.length > MAX_REVIEW_CHARACTERS) {
      setError(`Review must be at most ${MAX_REVIEW_CHARACTERS} characters.`);
      return;
    }

    setLoading(true);
    setError(null);
    setPrediction(null);

    try {
      const result = await predictReview(review);
      addPredictions([review], [result]);
      setPrediction(result);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Prediction request failed.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <PageHeading
        title="Single review analyzer"
        description="Send one product review to the configured FastAPI model."
      />

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Panel
          title="Review text"
          description="The backend tokenizes and truncates input to its configured 200-token maximum."
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <label
              htmlFor="review-text"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Product review
            </label>
            <textarea
              id="review-text"
              value={text}
              onChange={(event) => setText(event.target.value)}
              maxLength={MAX_REVIEW_CHARACTERS}
              rows={9}
              placeholder="Paste a product review to classify…"
              className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            />
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <span className="text-xs text-slate-500">
                {text.length.toLocaleString()} /{" "}
                {MAX_REVIEW_CHARACTERS.toLocaleString()} characters
              </span>
              <button
                type="submit"
                disabled={loading || !ready}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Sparkles size={16} />
                )}
                {loading ? "Analyzing…" : "Analyze review"}
              </button>
            </div>
          </form>

          {error && (
            <div className="mt-4">
              <ErrorNotice message={error} />
            </div>
          )}
        </Panel>

        <Panel
          title="Prediction result"
          description="Category, confidence, and all class probabilities returned by the backend."
        >
          {!prediction ? (
            <div className="flex min-h-64 flex-col items-center justify-center text-center">
              <span className="rounded-2xl bg-indigo-50 p-3 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                <Sparkles size={22} />
              </span>
              <p className="mt-4 font-medium text-slate-800 dark:text-slate-100">
                Your result will appear here
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Submit a review to request a prediction.
              </p>
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <CategoryBadge category={prediction.category} />
                <span className="text-sm font-semibold tabular-nums text-slate-800 dark:text-slate-100">
                  {(prediction.confidence * 100).toFixed(2)}% confidence
                </span>
              </div>
              <div className="mt-6 space-y-4">
                {CATEGORIES.map((category) => {
                  const probability = prediction.probabilities[category];

                  return (
                    <div key={category}>
                      <div className="mb-1.5 flex justify-between gap-4 text-xs">
                        <span className="text-slate-600 dark:text-slate-300">
                          {category}
                        </span>
                        <span className="font-medium tabular-nums text-slate-800 dark:text-slate-100">
                          {(probability * 100).toFixed(2)}%
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-indigo-600 transition-all"
                          style={{ width: `${probability * 100}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => {
                  setText("");
                  setPrediction(null);
                  setError(null);
                }}
                className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              >
                <RotateCcw size={15} /> Clear
              </button>
            </div>
          )}
        </Panel>
      </div>

      {records.length > 0 && (
        <div className="mt-6">
          <Panel
            title="Recent confidence"
            description="Confidence values from recent successful predictions saved in this browser."
          >
            <RecentConfidenceChart records={records} />
          </Panel>
        </div>
      )}
    </>
  );
}
