"use client";

import { useMemo } from "react";
import { Chart } from "react-chartjs-2";
import { useDashRows } from "@/lib/useDashRows";
import { initChartDefaults } from "@/lib/chartDefaults";
import { PALETTE } from "@/lib/format";
import type { WeeklyRow } from "@/lib/types";

export default function WeeklyChart() {
  initChartDefaults();
  const { rows } = useDashRows<WeeklyRow>("dash_weekly", ["yr", "branch_id", "category_id"]);

  const { labels, revenues, orders, year } = useMemo(() => {
    const yr = rows[0]?.yr;
    const revByWk = new Map<number, number>();
    const ordByWk = new Map<number, number>();
    for (const r of rows) {
      revByWk.set(r.wk, (revByWk.get(r.wk) ?? 0) + Number(r.revenue));
      ordByWk.set(r.wk, (ordByWk.get(r.wk) ?? 0) + Number(r.num_orders));
    }
    const wks = Array.from(revByWk.keys()).sort((a, b) => a - b);
    return {
      year: yr,
      labels: wks.map((w) => "W" + w),
      revenues: wks.map((w) => revByWk.get(w) ?? 0),
      orders: wks.map((w) => ordByWk.get(w) ?? 0),
    };
  }, [rows]);

  return (
    <div className="card c-pay">
      <div className="ct">Weekly Orders &amp; Revenue {year ? `(${year})` : ""}</div>
      <div className="ch">
        <Chart
          type="bar"
          data={{
            labels,
            datasets: [
              {
                type: "line" as const,
                label: "Revenue",
                data: revenues,
                borderColor: PALETTE.GOLD,
                backgroundColor: (ctx: import("chart.js").ScriptableContext<"line">) => {
                  const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, 200);
                  g.addColorStop(0, "rgba(200,150,62,0.25)");
                  g.addColorStop(1, "rgba(200,150,62,0.01)");
                  return g;
                },
                fill: true,
                borderWidth: 1.5,
                pointRadius: 0,
                tension: 0.4,
                yAxisID: "yR",
              },
              {
                type: "bar" as const,
                label: "Orders",
                data: orders,
                backgroundColor: "rgba(79,142,247,0.3)",
                borderColor: PALETTE.BLUE,
                borderWidth: 0,
                borderRadius: 2,
                yAxisID: "yL",
              },
            ],
          }}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: "top", labels: { font: { size: 9 } } } },
            scales: {
              yR: {
                position: "right",
                grid: { display: false },
                ticks: { callback: (v) => "€" + (Number(v) / 1000).toFixed(0) + "K", font: { size: 8 } },
              },
              yL: { grid: { color: "rgba(37,48,71,0.5)" }, ticks: { font: { size: 8 } } },
              x: { grid: { display: false }, ticks: { maxTicksLimit: 13, font: { size: 8 } } },
            },
          }}
        />
      </div>
    </div>
  );
}
