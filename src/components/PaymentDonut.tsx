"use client";

import { useMemo } from "react";
import { Doughnut } from "react-chartjs-2";
import { useDashRows } from "@/lib/useDashRows";
import { initChartDefaults } from "@/lib/chartDefaults";
import { PALETTE_LIST } from "@/lib/format";
import type { PaymentRow } from "@/lib/types";

export default function PaymentDonut() {
  initChartDefaults();
  const { rows } = useDashRows<PaymentRow>(
    "dash_payment_methods",
    ["yr", "branch_id"]
  );

  const { labels, values } = useMemo(() => {
    const totals = new Map<string, number>();
    for (const r of rows) {
      totals.set(r.payment_method, (totals.get(r.payment_method) ?? 0) + Number(r.num_orders));
    }
    const sorted = Array.from(totals.entries()).sort((a, b) => b[1] - a[1]);
    return { labels: sorted.map((x) => x[0]), values: sorted.map((x) => x[1]) };
  }, [rows]);

  return (
    <div className="card" style={{ flex: 1 }}>
      <div className="ct">Payment Methods</div>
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
            cutout: "58%",
            plugins: { legend: { position: "right", labels: { font: { size: 9 } } } },
          }}
        />
      </div>
    </div>
  );
}
