"use client";

import { useDashRows } from "@/lib/useDashRows";
import { fmtEuro, fmtPct } from "@/lib/format";
import type { Headline } from "@/lib/types";

export default function KeyStats() {
  const { rows } = useDashRows<Headline>("dash_headline");
  const h = rows[0];
  const fmt = (v?: number) => (v == null ? "…" : fmtEuro(v));

  return (
    <div className="card" style={{ flex: "0 0 auto" }}>
      <div className="ct">Key Stats (all-time)</div>
      <Row label="Gross Revenue" value={fmt(h?.gross_revenue)} />
      <Row label="Net (after VAT)" value={fmt(h?.net_revenue)} />
      <Row
        label="Cancellation Rate"
        value={h ? fmtPct(h.cancellation_rate_pct, 2) : "…"}
        color="var(--red)"
      />
      <Row label="Discounts Given" value={fmt(h?.discounts_total)} />
      <Row label="Avg. per Branch/day" value={fmt(h?.avg_per_branch_day)} />
    </div>
  );
}

function Row({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="stat-row">
      <span className="stat-lbl">{label}</span>
      <span className="stat-val" style={color ? { color } : undefined}>
        {value}
      </span>
    </div>
  );
}
