"use client";

import { PageHeading, Panel } from "@/components/ui";
import { useBackendStatus } from "@/lib/use-backend-status";
import { CATEGORIES } from "@/lib/types";

export default function ModelPage() {
  const { status, refresh } = useBackendStatus();

  return (
    <>
      <PageHeading
        title="Model information"
        description="Checkpoint details and live readiness information reported by the FastAPI backend."
        action={
          <button
            type="button"
            onClick={() => void refresh()}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Refresh status
          </button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Configured checkpoint">
          <dl className="space-y-4 text-sm">
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Architecture</dt>
              <dd className="mt-1 font-medium text-slate-900 dark:text-white">
                Fine-tuned DistilBERT sequence classifier
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Checkpoint</dt>
              <dd className="mt-1 font-mono text-slate-800 dark:text-slate-200">
                models/distilbert/seed_123/
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">
                Maximum token sequence
              </dt>
              <dd className="mt-1 font-medium text-slate-900 dark:text-white">
                200 tokens
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Inference</dt>
              <dd className="mt-1 font-medium text-slate-900 dark:text-white">
                Existing checkpoint only; this interface does not train or update weights.
              </dd>
            </div>
          </dl>
        </Panel>

        <Panel
          title="Backend-reported status"
          description="Fetched from the backend health endpoint."
        >
          {status.kind === "checking" ? (
            <p className="text-sm text-slate-500">Checking backend…</p>
          ) : status.kind === "offline" ? (
            <div>
              <p className="font-medium text-rose-700 dark:text-rose-300">
                Backend unavailable
              </p>
              <p className="mt-2 break-words text-sm text-slate-500 dark:text-slate-400">
                {status.message}
              </p>
            </div>
          ) : (
            <dl className="space-y-4 text-sm">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Status</dt>
                <dd className="mt-1 font-medium text-emerald-700 dark:text-emerald-300">
                  {status.health.status}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Model loaded</dt>
                <dd className="mt-1 font-medium text-slate-900 dark:text-white">
                  {status.health.model_loaded ? "Yes" : "No"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Device</dt>
                <dd className="mt-1 font-medium text-slate-900 dark:text-white">
                  {status.health.model_device}
                </dd>
              </div>
            </dl>
          )}
        </Panel>
      </div>

      <div className="mt-6">
        <Panel
          title="Classification labels"
          description="The ordered labels configured by the model checkpoint."
        >
          <ol className="space-y-3">
            {CATEGORIES.map((category, index) => (
              <li
                key={category}
                className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-200"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {index + 1}
                </span>
                {category}
              </li>
            ))}
          </ol>
          {status.kind === "online" &&
            status.health.model_labels.some(
              (label, index) => label !== CATEGORIES[index],
            ) && (
              <p className="mt-4 text-sm text-rose-700 dark:text-rose-300">
                Backend label order differs from the frontend contract.
              </p>
            )}
        </Panel>
      </div>
    </>
  );
}
