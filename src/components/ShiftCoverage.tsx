"use client";

import { useDashRows } from "@/lib/useDashRows";
import { PALETTE } from "@/lib/format";
import type { ShiftCoverageRow } from "@/lib/types";

const SHIFT_LABEL: Record<string, string> = {
  Ochtend: "Morning",
  Middag: "Afternoon",
  Avond: "Evening",
  "Volledige dag": "Full Day",
};

const COLORS = [PALETTE.GOLD, PALETTE.BLUE, PALETTE.GREEN, PALETTE.PURPLE];

export default function ShiftCoverage() {
  const { rows } = useDashRows<ShiftCoverageRow>("dash_shift_coverage");
  const sorted = [...rows].sort((a, b) => Number(b.coverage_pct) - Number(a.coverage_pct));

  return (
    <div className="card" style={{ flex: "0 0 auto" }}>
      <div className="ct">Staff Coverage — Shift Type</div>
      {sorted.map((s, i) => (
        <div className="bar-row" key={s.shift_type}>
          <div className="bar-lbl">{SHIFT_LABEL[s.shift_type] ?? s.shift_type}</div>
          <div className="bar-track">
            <div
              className="bar-fill"
              style={{ width: `${Number(s.coverage_pct)}%`, background: COLORS[i % COLORS.length] }}
            />
          </div>
          <div className="bar-val">{Number(s.coverage_pct).toFixed(0)}%</div>
        </div>
      ))}
    </div>
  );
}
