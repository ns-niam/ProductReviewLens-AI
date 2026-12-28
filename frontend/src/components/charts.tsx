"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatPercent } from "@/components/ui";
import {
  CATEGORIES,
  type Category,
  type PredictionRecord,
} from "@/lib/types";

const categoryColors: Record<Category, string> = {
  "App Features & Usability": "#4f46e5",
  "Pricing & Access": "#8b5cf6",
  "Response Quality": "#f59e0b",
  "Technical Reliability": "#f43f5e",
};

export interface CategoryCount {
  category: Category;
  count: number;
}

export function CategoryDistributionChart({
  data,
}: {
  data: CategoryCount[];
}) {
  const chartData = data.filter((item) => item.count > 0);

  return (
    <div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="count"
              nameKey="category"
              innerRadius={62}
              outerRadius={94}
              paddingAngle={3}
              stroke="none"
            >
              {chartData.map((item) => (
                <Cell
                  key={item.category}
                  fill={categoryColors[item.category]}
                />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
        {CATEGORIES.map((category) => {
          const count =
            data.find((item) => item.category === category)?.count ?? 0;

          return (
            <li
              key={category}
              className="flex items-center justify-between gap-3 text-xs"
            >
              <span className="flex min-w-0 items-center gap-2 text-slate-600 dark:text-slate-300">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: categoryColors[category] }}
                />
                <span className="truncate">{category}</span>
              </span>
              <span className="font-medium tabular-nums text-slate-900 dark:text-white">
                {count}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function RecentConfidenceChart({
  records,
}: {
  records: PredictionRecord[];
}) {
  const data = [...records]
    .slice(0, 12)
    .reverse()
    .map((record, index) => ({
      index: `#${index + 1}`,
      confidence: record.prediction.confidence,
      category: record.prediction.category,
    }));

  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 8, left: -18, bottom: 4 }}
        >
          <CartesianGrid
            stroke="var(--chart-grid)"
            strokeDasharray="3 3"
            vertical={false}
          />
          <XAxis dataKey="index" tickLine={false} axisLine={false} />
          <YAxis
            domain={[0, 1]}
            tickFormatter={(value) => formatPercent(Number(value))}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            formatter={(value) => [
              formatPercent(Number(value)),
              "Confidence",
            ]}
          />
          <Legend />
          <Bar
            dataKey="confidence"
            name="Prediction confidence"
            fill="#4f46e5"
            radius={[5, 5, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
