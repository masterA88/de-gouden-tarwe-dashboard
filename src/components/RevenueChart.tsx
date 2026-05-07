"use client";

import { useMemo } from "react";
import { Line } from "react-chartjs-2";
import { useDashRows } from "@/lib/useDashRows";
import { initChartDefaults } from "@/lib/chartDefaults";
import { MONTH_LABELS, PALETTE } from "@/lib/format";
import type { MonthlyRevenue } from "@/lib/types";

export default function RevenueChart() {
  initChartDefaults();
  const { rows } = useDashRows<MonthlyRevenue>(
    "dash_monthly_revenue",
    ["yr", "branch_id", "category_id"]
  );

  const { labels, values } = useMemo(() => {
    const totals = new Map<string, number>(); // "yyyy-mm" -> revenue
    for (const r of rows) {
      const key = `${r.yr}-${String(r.mo).padStart(2, "0")}`;
      totals.set(key, (totals.get(key) ?? 0) + Number(r.revenue));
    }
    const sorted = Array.from(totals.entries()).sort(([a], [b]) => (a < b ? -1 : 1));
    return {
      labels: sorted.map(([k]) => {
        const [y, m] = k.split("-");
        return `${MONTH_LABELS[Number(m) - 1]}'${y.slice(2)}`;
      }),
      values: sorted.map(([, v]) => v / 1000), // €K
    };
  }, [rows]);

  return (
    <div className="card c-rev">
      <div className="ct">Monthly Revenue Trend</div>
      <div className="ch">
        <Line
          data={{
            labels,
            datasets: [
              {
                data: values,
                borderColor: PALETTE.GOLD,
                backgroundColor: (ctx) => {
                  const c = ctx.chart.ctx;
                  const g = c.createLinearGradient(0, 0, 0, 200);
                  g.addColorStop(0, "rgba(200,150,62,0.35)");
                  g.addColorStop(1, "rgba(200,150,62,0.01)");
                  return g;
                },
                borderWidth: 1.5,
                pointRadius: 0,
                pointHoverRadius: 3,
                fill: true,
                tension: 0.4,
              },
            ],
          }}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: { callbacks: { label: (it) => `€${(it.parsed.y ?? 0).toFixed(0)}K` } },
            },
            scales: {
              x: { grid: { display: false }, ticks: { maxTicksLimit: 12, maxRotation: 0, font: { size: 8 } } },
              y: {
                grid: { color: "rgba(37,48,71,0.5)" },
                ticks: { callback: (v) => "€" + Math.round(Number(v)) + "K", font: { size: 8 } },
              },
            },
          }}
        />
      </div>
    </div>
  );
}
