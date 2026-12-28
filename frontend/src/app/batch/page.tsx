"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle, Upload } from "lucide-react";

import {
  CategoryBadge,
  ErrorNotice,
  PageHeading,
  Panel,
} from "@/components/ui";
import { predictBatch } from "@/lib/api";
import { useHistory } from "@/lib/history-context";
import {
  MAX_BATCH_REVIEWS,
  MAX_REVIEW_CHARACTERS,
  type PredictionResponse,
} from "@/lib/types";

interface BatchResult {
  review: string;
  prediction: PredictionResponse;
}

export default function BatchPage() {
  const { ready, addPredictions } = useHistory();
  const [input, setInput] = useState("");
  const [results, setResults] = useState<BatchResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const reviews = input
    .split(/\r?\n/)
    .map((review) => review.trim())
    .filter((review) => review.length > 0);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setResults([]);

    if (reviews.length === 0) {
      setError("Enter at least one review, with one review per line.");
      return;
    }
    if (reviews.length > MAX_BATCH_REVIEWS) {
      setError(`A batch can contain at most ${MAX_BATCH_REVIEWS} reviews.`);
      return;
    }
    if (reviews.some((review) => review.length > MAX_REVIEW_CHARACTERS)) {
      setError(
        `Each review must be at most ${MAX_REVIEW_CHARACTERS} characters.`,
      );
      return;
    }

    setLoading(true);
    try {
      const response = await predictBatch(reviews);
      if (response.predictions.length !== reviews.length) {
        throw new Error(
          "Backend returned a different number of results than submitted reviews.",
        );
      }

      addPredictions(reviews, response.predictions);
      setResults(
        reviews.map((review, index) => ({
          review,
          prediction: response.predictions[index],
        })),
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Batch prediction request failed.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <PageHeading
        title="Batch review analyzer"
        description={`Submit up to ${MAX_BATCH_REVIEWS} reviews in one request. Put each review on its own line.`}
      />

      <Panel
        title="Reviews"
        description="Empty lines are ignored. Each non-empty line is sent as one review."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <label
            htmlFor="batch-reviews"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            One review per line
          </label>
          <textarea
            id="batch-reviews"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            maxLength={
              MAX_REVIEW_CHARACTERS * MAX_BATCH_REVIEWS + MAX_BATCH_REVIEWS
            }
            rows={8}
            placeholder={"Easy to navigate.\nThe subscription costs too much."}
            className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
          />
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <span className="text-xs text-slate-500">
              {reviews.length} / {MAX_BATCH_REVIEWS} reviews
            </span>
            <button
              type="submit"
              disabled={loading || !ready}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Upload size={16} />
              )}
              {loading ? "Analyzing batch…" : "Analyze batch"}
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-4">
            <ErrorNotice message={error} />
          </div>
        )}
      </Panel>

      {results.length > 0 && (
        <div className="mt-6">
          <Panel
            title={`Batch results (${results.length})`}
            description="Results are displayed in the same order as submitted reviews."
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)] text-xs uppercase tracking-wide text-slate-500">
                    <th className="pb-3 pr-4 font-medium">Review</th>
                    <th className="pb-3 pr-4 font-medium">Predicted category</th>
                    <th className="pb-3 text-right font-medium">Confidence</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map(({ review, prediction }, index) => (
                    <tr
                      key={`${index}-${prediction.category}`}
                      className="border-b border-[var(--border)] last:border-0"
                    >
                      <td className="max-w-md py-4 pr-4 text-slate-700 dark:text-slate-200">
                        {review}
                      </td>
                      <td className="py-4 pr-4">
                        <CategoryBadge category={prediction.category} />
                      </td>
                      <td className="py-4 text-right tabular-nums text-slate-700 dark:text-slate-200">
                        {(prediction.confidence * 100).toFixed(2)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>
      )}
    </>
  );
}
