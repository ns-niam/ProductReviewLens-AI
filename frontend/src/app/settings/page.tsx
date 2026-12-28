"use client";

import {
  CheckCircle2,
  CircleAlert,
  LoaderCircle,
  Trash2,
} from "lucide-react";
import { useState } from "react";

import { PageHeading, Panel } from "@/components/ui";
import { useTheme, type Theme } from "@/app/providers";
import { API_TARGET_URL } from "@/lib/api";
import { useHistory } from "@/lib/history-context";
import { useBackendStatus } from "@/lib/use-backend-status";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { records, clearHistory } = useHistory();
  const { status, refresh } = useBackendStatus();
  const [cleared, setCleared] = useState(false);

  function handleClearHistory() {
    clearHistory();
    setCleared(true);
  }

  return (
    <>
      <PageHeading
        title="Settings"
        description="Manage the backend connection, appearance, and locally saved prediction history."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title="Backend connection"
          description="Requests use a same-origin proxy and the status check calls the backend GET /health."
          action={
            <button
              type="button"
              onClick={() => void refresh()}
              className="text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-300"
            >
              Check again
            </button>
          }
        >
          <p className="break-all font-mono text-xs text-slate-600 dark:text-slate-300">
            {API_TARGET_URL}
          </p>
          <div className="mt-4 flex items-center gap-2 text-sm">
            {status.kind === "checking" ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                <span className="text-slate-600 dark:text-slate-300">
                  Checking connection…
                </span>
              </>
            ) : status.kind === "online" ? (
              <>
                <CheckCircle2 size={16} className="text-emerald-600" />
                <span className="text-emerald-700 dark:text-emerald-300">
                  Connected; model is ready on {status.health.model_device}.
                </span>
              </>
            ) : (
              <>
                <CircleAlert size={16} className="text-rose-600" />
                <span className="text-rose-700 dark:text-rose-300">
                  {status.message}
                </span>
              </>
            )}
          </div>
        </Panel>

        <Panel
          title="Appearance"
          description="Theme preference is saved in this browser."
        >
          <label
            htmlFor="theme"
            className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Color theme
          </label>
          <select
            id="theme"
            value={theme}
            onChange={(event) => setTheme(event.target.value as Theme)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 sm:max-w-xs"
          >
            <option value="system">Use system setting</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </Panel>

        <Panel
          title="Local prediction history"
          description="History is kept in this browser only, not sent to the backend."
        >
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {records.length} saved prediction{records.length === 1 ? "" : "s"}.
            Up to 500 recent results are retained.
          </p>
          {cleared && (
            <p
              role="status"
              className="mt-3 text-sm text-emerald-700 dark:text-emerald-300"
            >
              Local history cleared.
            </p>
          )}
          <button
            type="button"
            onClick={handleClearHistory}
            disabled={records.length === 0}
            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-rose-200 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950/40"
          >
            <Trash2 size={15} /> Clear local history
          </button>
        </Panel>
      </div>
    </>
  );
}
