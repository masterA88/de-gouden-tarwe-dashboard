"use client";

import { useMemo } from "react";
import { Doughnut } from "react-chartjs-2";
import { useDashRows } from "@/lib/useDashRows";
import { initChartDefaults } from "@/lib/chartDefaults";
import { PALETTE_LIST } from "@/lib/format";
import type { SupplierPerfRow } from "@/lib/types";

export default function SupplierChart() {
  initChartDefaults();
  const { rows } = useDashRows<SupplierPerfRow>("dash_supplier_perf");

  const { labels, values } = useMemo(() => {
    const sorted = [...rows].sort(
      (a, b) => Number(b.total_value) - Number(a.total_value)
    );
    const top = sorted.slice(0, 6);
    const otherSum = sorted.slice(6).reduce((s, r) => s + Number(r.total_value), 0);
    const labels = top.map((r) => r.supplier_name);
    const values = top.map((r) => Number(r.total_value));
    if (otherSum > 0) {
      labels.push("Other");
      values.push(otherSum);
    }
    return { labels, values };
  }, [rows]);

  return (
    <div className="card c-inv">
      <div className="ct">Supplier Spend Distribution</div>
      <div className="ch">
        <Doughnut
          data={{
            labels,
            datasets: [
              {
                data: values,
                backgroundColor: labels.map((_, i) => PALETTE_LIST[i % PALETTE_LIST.length]),
                borderWidth: 2,
                borderColor: "#161b27",
              },
            ],
          }}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            cutout: "50%",
            plugins: {
              legend: {
                position: "right",
                labels: { font: { size: 8 }, boxWidth: 7, padding: 6 },
              },
            },
          }}
        />
      </div>
    </div>
  );
}
