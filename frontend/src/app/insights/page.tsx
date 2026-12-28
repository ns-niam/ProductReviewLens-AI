"use client";

import { BarChart3, Target } from "lucide-react";

import {
  CategoryDistributionChart,
  RecentConfidenceChart,
} from "@/components/charts";
import {
  EmptyState,
  PageHeading,
  Panel,
  StatCard,
} from "@/components/ui";
import { useHistory } from "@/lib/history-context";
import { CATEGORIES } from "@/lib/types";

export default function InsightsPage() {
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

  return (
    <>
      <PageHeading
        title="Prediction insights"
        description="Charts summarize successful predictions saved in this browser; they are not server-wide analytics."
      />

      {!ready ? (
        <p className="text-sm text-slate-500">Loading saved browser history…</p>
      ) : records.length === 0 ? (
        <EmptyState
          title="No prediction data to chart"
          description="Run a single or batch analysis first. Charts are generated from actual backend responses."
        />
      ) : (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-2">
            <StatCard
              title="Saved predictions"
              value={String(records.length)}
              detail="Successful results in this browser"
              icon={BarChart3}
            />
            <StatCard
              title="Mean confidence"
              value={
                averageConfidence === null
                  ? "—"
                  : `${(averageConfidence * 100).toFixed(1)}%`
              }
              detail="Calculated from saved prediction responses"
              icon={Target}
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <Panel
              title="Category distribution"
              description="Actual predicted category counts."
            >
              <CategoryDistributionChart data={distribution} />
            </Panel>
            <Panel
              title="Recent prediction confidence"
              description="Confidence values from the latest 12 saved predictions."
            >
              <RecentConfidenceChart records={records} />
            </Panel>
          </div>
        </>
      )}
    </>
  );
}
