"use client";

import { useMemo } from "react";
import { Doughnut } from "react-chartjs-2";
import { useDashRows } from "@/lib/useDashRows";
import { initChartDefaults } from "@/lib/chartDefaults";
import { fmtEuro } from "@/lib/format";
import type { KpiGrain } from "@/lib/types";

// Latest-year actual revenue vs +10% target.
export default function RevenueGauge() {
  initChartDefaults();
  const { rows } = useDashRows<KpiGrain>("dash_kpis_grain", ["branch_id", "category_id"]);

  const { actual, target, gap, pct } = useMemo(() => {
    if (rows.length === 0) return { actual: 0, target: 0, gap: 0, pct: 0 };
    const latestYear = Math.max(...rows.map((r) => r.yr));
    const actual = rows.filter((r) => r.yr === latestYear).reduce((s, r) => s + Number(r.revenue), 0);
    const prev = rows.filter((r) => r.yr === latestYear - 1).reduce((s, r) => s + Number(r.revenue), 0);
    const target = prev > 0 ? prev * 1.1 : actual * 1.1;
    const gap = Math.max(target - actual, 0);
    const pct = target > 0 ? Math.round((actual / target) * 100) : 0;
    return { actual, target, gap, pct };
  }, [rows]);

  const data = {
    datasets: [
      {
        data: [Math.min(pct, 100), Math.max(100 - pct, 0)],
        backgroundColor: ["#c8963e", "#1c2333"],
        borderWidth: 0,
        circumference: 180,
        rotation: -90,
      },
    ],
  };
  const opts = {
    cutout: "72%" as const,
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    animation: { duration: 800 },
  };

  return (
    <div className="card" style={{ flex: "0 0 auto" }}>
      <div className="ct">Revenue vs. Target (latest year)</div>
      <div className="gauge-wrap" style={{ height: 80 }}>
        <Doughnut data={data} options={opts} />
        <div className="gauge-center">
          <div className="gauge-num">{pct}%</div>
          <div className="gauge-lbl">of goal</div>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
        <Cell label="Actual" value={fmtEuro(actual)} color="var(--green)" />
        <Cell label="Target" value={fmtEuro(target)} color="var(--t2)" />
        <Cell label="Gap" value={fmtEuro(gap)} color="var(--amber)" />
      </div>
    </div>
  );
}

function Cell({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{ textAlign: "center" }}>
      <div style={{ fontSize: 8, color: "var(--t3)", textTransform: "uppercase" }}>{label}</div>
      <div style={{ fontSize: 11, fontWeight: 600, color }}>{value}</div>
    </div>
  );
}
