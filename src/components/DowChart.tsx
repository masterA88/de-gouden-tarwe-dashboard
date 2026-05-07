"use client";

import { useMemo } from "react";
import { Bar } from "react-chartjs-2";
import { useDashRows } from "@/lib/useDashRows";
import { initChartDefaults } from "@/lib/chartDefaults";
import { DOW_LABELS, PALETTE } from "@/lib/format";
import type { DowRow } from "@/lib/types";

export default function DowChart() {
  initChartDefaults();
  const { rows } = useDashRows<DowRow>("dash_dow", ["yr", "branch_id", "category_id"]);

  const { values } = useMemo(() => {
    const totals = new Array(7).fill(0);
    for (const r of rows) totals[r.dow] += Number(r.num_orders);
    const sum = totals.reduce((a, b) => a + b, 0) || 1;
    const avg = sum / 7;
    return { values: totals.map((v) => Math.round((v / avg) * 100)) };
  }, [rows]);

  return (
    <div className="card c-dow">
      <div className="ct">Sales by Day of Week (index vs avg)</div>
      <div className="ch">
        <Bar
          data={{
            labels: DOW_LABELS,
            datasets: [
              {
                data: values,
                backgroundColor: values.map((_, i) =>
                  i === 5 ? PALETTE.GOLD : i === 6 ? PALETTE.PURPLE : PALETTE.BLUE
                ),
                borderRadius: 4,
                borderWidth: 0,
              },
            ],
          }}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              y: {
                grid: { color: "rgba(37,48,71,0.5)" },
                ticks: { callback: (v) => v + "%", font: { size: 8 } },
              },
              x: { grid: { display: false }, ticks: { font: { size: 8 } } },
            },
          }}
        />
      </div>
    </div>
  );
}
