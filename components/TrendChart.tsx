"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TrendPoint } from "@/lib/types";

export function TrendChart({
  title,
  unit,
  data,
  color = "#0F766E",
  domain,
  secondary,
}: {
  title: string;
  unit?: string;
  data: TrendPoint[];
  color?: string;
  domain?: [number | "auto", number | "auto"];
  secondary?: { name: string; data: TrendPoint[]; color: string };
}) {
  const formatted = data.map((p) => ({
    date: shortDate(p.date),
    value: p.value,
  }));
  const formattedSecondary = secondary
    ? secondary.data.map((p) => ({
        date: shortDate(p.date),
        value: p.value,
      }))
    : null;

  const merged = formattedSecondary
    ? formatted.map((p, i) => ({
        date: p.date,
        primary: p.value,
        secondary: formattedSecondary[i]?.value,
      }))
    : formatted.map((p) => ({ date: p.date, primary: p.value }));

  const last = data.at(-1);

  return (
    <div className="rounded-xl border border-ink-100 bg-white p-4">
      <div className="flex items-baseline justify-between mb-2">
        <h3 className="text-sm font-semibold text-ink-700">{title}</h3>
        {last !== undefined && (
          <span className="text-sm tabular-nums text-ink-500">
            Latest: <span className="text-ink-900 font-medium">{last.value}</span>
            {unit ? ` ${unit}` : ""}
          </span>
        )}
      </div>
      <div className="h-36">
        {merged.length === 0 ? (
          <div className="h-full grid place-items-center text-xs text-ink-500">
            No data
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={merged}
              margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
            >
              <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                stroke="#94A3B8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#94A3B8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                domain={domain || ["auto", "auto"]}
                width={28}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 8,
                  border: "1px solid #E2E8F0",
                  fontSize: 12,
                }}
              />
              <Line
                type="monotone"
                dataKey="primary"
                stroke={color}
                strokeWidth={2}
                dot={{ r: 2 }}
                isAnimationActive={false}
              />
              {secondary && (
                <Line
                  type="monotone"
                  dataKey="secondary"
                  stroke={secondary.color}
                  strokeWidth={2}
                  dot={{ r: 2 }}
                  isAnimationActive={false}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

function shortDate(iso: string) {
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}
