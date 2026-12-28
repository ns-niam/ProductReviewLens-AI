"use client";

import { ArrowRight, BarChart3, Layers3, Target } from "lucide-react";
import Link from "next/link";

import {
  CategoryDistributionChart,
} from "@/components/charts";
import {
  CategoryBadge,
  EmptyState,
  PageHeading,
  Panel,
  StatCard,
} from "@/components/ui";
import { useHistory } from "@/lib/history-context";
import { CATEGORIES } from "@/lib/types";

export default function DashboardPage() {
  const { records, ready } = useHistory();

  const distribution = CATEGORIES.map((category) => ({
    category,
    count: records.filter(
      (record) => record.prediction.category === category,
    ).length,
  }));

  const averageConfidence =
    records.length === 0
      ? null
      : records.reduce(
          (total, record) => total + record.prediction.confidence,
          0,
        ) / records.length;

  const categoriesSeen = distribution.filter((item) => item.count > 0).length;

  return (
    <>
      <PageHeading
        title="Dashboard"
        description="A live summary of predictions made from this browser."
        action={
          <Link
            href="/analyze"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Analyze a review <ArrowRight size={16} />
          </Link>
        }
      />

      {!ready ? (
        <p className="text-sm text-slate-500">Loading saved browser history…</p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              title="Reviews analyzed"
              value={String(records.length)}
              detail="Successful predictions saved in this browser"
              icon={Layers3}
            />
            <StatCard
              title="Average confidence"
              value={
                averageConfidence === null
                  ? "—"
                  : `${(averageConfidence * 100).toFixed(1)}%`
              }
              detail={
                averageConfidence === null
                  ? "Available after the first prediction"
                  : "Mean confidence of saved predictions"
              }
              icon={Target}
            />
            <StatCard
              title="Categories found"
              value={`${categoriesSeen} / ${CATEGORIES.length}`}
              detail="Categories represented in saved predictions"
              icon={BarChart3}
            />
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
            <Panel
              title="Category distribution"
              description="Counts calculated from successful predictions saved locally."
            >
              {records.length === 0 ? (
                <EmptyState
                  title="No predictions yet"
                  description="Analyze a single review or submit a batch to populate this chart."
                  action={
                    <Link
                      href="/analyze"
                      className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                    >
                      Open review analyzer
                    </Link>
                  }
                />
              ) : (
                <CategoryDistributionChart data={distribution} />
              )}
            </Panel>

            <Panel
              title="Recent predictions"
              description="Most recent results stored in this browser."
              action={
                <Link
                  href="/insights"
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                >
                  View insights
                </Link>
              }
            >
              {records.length === 0 ? (
                <EmptyState
                  title="Activity will appear here"
                  description="Only results returned successfully by the backend are included."
                />
              ) : (
                <div className="space-y-4">
                  {records.slice(0, 6).map((record) => (
                    <div
                      key={record.id}
                      className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-4 last:border-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                          {record.review}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {new Date(record.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <CategoryBadge category={record.prediction.category} />
                        <p className="mt-1 text-xs tabular-nums text-slate-500">
                          {(record.prediction.confidence * 100).toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Panel>
          </div>
        </>
      )}
    </>
  );
}
