"use client";

import { Bar } from "react-chartjs-2";
import { useDashRows } from "@/lib/useDashRows";
import { initChartDefaults } from "@/lib/chartDefaults";
import { PALETTE } from "@/lib/format";
import type { LoyaltyRevenueRow } from "@/lib/types";

const TIER_COLOR: Record<string, string> = {
  "Non-member": "#253047",
  Bronze: "#cd7f32",
  Silver: "#c0c0c0",
  Gold: PALETTE.GOLD,
  Platinum: "#b9f2ff",
};

export default function LoyaltyTierChart() {
  initChartDefaults();
  const { rows } = useDashRows<LoyaltyRevenueRow>("dash_loyalty_revenue");
  const sorted = [...rows].sort((a, b) => a.sort_order - b.sort_order);

  return (
    <div className="card c-loyal">
      <div className="ct">Avg. Order Value per Loyalty Tier</div>
      <div className="ch">
        <Bar
          data={{
            labels: sorted.map((r) => r.tier),
            datasets: [
              {
                data: sorted.map((r) => Number(r.avg_order_value)),
                backgroundColor: sorted.map((r) => TIER_COLOR[r.tier] ?? PALETTE.GOLD),
                borderRadius: 4,
                borderWidth: 0,
              },
            ],
          }}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: { callbacks: { label: (it) => "€" + Number(it.parsed.y).toFixed(2) } },
            },
            scales: {
              y: {
                grid: { color: "rgba(37,48,71,0.5)" },
                ticks: { callback: (v) => "€" + v, font: { size: 8 } },
              },
              x: { grid: { display: false }, ticks: { font: { size: 8 } } },
            },
          }}
        />
      </div>
    </div>
  );
}
