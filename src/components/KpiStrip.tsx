"use client";

import { useMemo } from "react";
import { useDashRows } from "@/lib/useDashRows";
import { fmtCount, fmtEuro } from "@/lib/format";
import type { KpiGrain, Headline } from "@/lib/types";

export default function KpiStrip() {
  const { rows: grain, loading } = useDashRows<KpiGrain>(
    "dash_kpis_grain",
    ["yr", "branch_id", "category_id"]
  );
  const { rows: headline } = useDashRows<Headline>("dash_headline");

  const totals = useMemo(() => {
    const revenue = grain.reduce((s, r) => s + Number(r.revenue), 0);
    const orders = grain.reduce((s, r) => s + Number(r.num_orders), 0);
    const aov = orders > 0 ? revenue / orders : 0;
    return { revenue, orders, aov };
  }, [grain]);

  const h = headline[0];

  return (
    <div className="kpi-strip">
      <Kpi color="var(--gold)"   label="Total Revenue"   value={loading ? "…" : fmtEuro(totals.revenue)} />
      <Kpi color="var(--blue)"   label="Total Orders"    value={loading ? "…" : fmtCount(totals.orders)} />
      <Kpi color="var(--green)"  label="Avg. Order Value" value={loading ? "…" : fmtEuro(totals.aov)} />
      <Kpi color="var(--purple)" label="Loyalty Members" value={h ? fmtCount(h.loyalty_members) : "…"} />
      <Kpi color="var(--amber)"  label="Active Branches" value={h ? String(h.active_branches) : "…"} />
    </div>
  );
}

function Kpi({ color, label, value }: { color: string; label: string; value: string }) {
  return (
    <div className="kpi" style={{ ["--kc" as never]: color }}>
      <div className="kpi-lbl">{label}</div>
      <div className="kpi-val">{value}</div>
    </div>
  );
}
