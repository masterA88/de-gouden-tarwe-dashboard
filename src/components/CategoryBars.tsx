"use client";

import { useMemo } from "react";
import { useDashRows } from "@/lib/useDashRows";
import { PALETTE_LIST, fmtEuro } from "@/lib/format";
import type { CategoryRevenue } from "@/lib/types";

export default function CategoryBars() {
  // Note: we ignore the category filter here (this card IS the category breakdown).
  const { rows, loading } = useDashRows<CategoryRevenue>(
    "dash_category_revenue",
    ["yr", "branch_id"]
  );

  const items = useMemo(() => {
    const totals = new Map<string, number>();
    for (const r of rows) {
      totals.set(r.category_name, (totals.get(r.category_name) ?? 0) + Number(r.revenue));
    }
    return Array.from(totals.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [rows]);

  const max = items[0]?.value ?? 1;

  return (
    <div className="card" style={{ flex: "0 0 auto" }}>
      <div className="ct">Revenue by Category</div>
      {loading ? (
        <div className="skeleton">Loading…</div>
      ) : (
        items.map((it, i) => (
          <div key={it.name} className="bar-row">
            <div className="bar-lbl">{it.name}</div>
            <div className="bar-track">
              <div
                className="bar-fill"
                style={{
                  width: `${(it.value / max) * 100}%`,
                  background: PALETTE_LIST[i % PALETTE_LIST.length],
                }}
              />
            </div>
            <div className="bar-val">{fmtEuro(it.value)}</div>
          </div>
        ))
      )}
    </div>
  );
}
