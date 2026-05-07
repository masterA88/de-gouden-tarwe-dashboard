"use client";

import { Bar } from "react-chartjs-2";
import { useDashRows } from "@/lib/useDashRows";
import { initChartDefaults } from "@/lib/chartDefaults";
import { PALETTE_LIST } from "@/lib/format";
import type { EmployeeDeptRow } from "@/lib/types";

export default function EmployeesChart() {
  initChartDefaults();
  const { rows } = useDashRows<EmployeeDeptRow>("dash_employees_dept");
  const sorted = [...rows].sort(
    (a, b) => Number(b.total_employees) - Number(a.total_employees)
  );

  return (
    <div className="card c-emp">
      <div className="ct">Employees by Department</div>
      <div className="ch">
        <Bar
          data={{
            labels: sorted.map((r) => r.department),
            datasets: [
              {
                data: sorted.map((r) => Number(r.total_employees)),
                backgroundColor: sorted.map((_, i) => PALETTE_LIST[i % PALETTE_LIST.length]),
                borderRadius: 4,
                borderWidth: 0,
              },
            ],
          }}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: "y" as const,
            plugins: { legend: { display: false } },
            scales: {
              x: { grid: { color: "rgba(37,48,71,0.5)" }, ticks: { font: { size: 8 } } },
              y: { grid: { display: false }, ticks: { font: { size: 8 } } },
            },
          }}
        />
      </div>
    </div>
  );
}
