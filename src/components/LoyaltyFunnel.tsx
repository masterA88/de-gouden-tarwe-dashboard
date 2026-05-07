"use client";

import { useDashRows } from "@/lib/useDashRows";
import { fmtCount } from "@/lib/format";
import type { LoyaltyFunnelRow } from "@/lib/types";

const TIER_ICON: Record<string, string> = {
  Bronze: "🥉",
  Silver: "🥈",
  Gold: "🥇",
  Platinum: "💎",
};

const COLOR_FOR_PCT = (pct: number) => {
  if (pct >= 90) return "#253047";
  if (pct >= 50) return "#e8b96a55";
  if (pct >= 25) return "#c8963e66";
  if (pct >= 15) return "#c8963e88";
  if (pct >= 6)  return "#e8b96aaa";
  return "#e8b96a";
};

export default function LoyaltyFunnel() {
  const { rows } = useDashRows<LoyaltyFunnelRow>("dash_loyalty_funnel");
  const sorted = [...rows].sort((a, b) => a.sort_order - b.sort_order);

  return (
    <div className="card" style={{ flex: "0 0 auto" }}>
      <div className="ct">Loyalty Funnel</div>
      {sorted.map((t) => {
        const color = COLOR_FOR_PCT(Number(t.pct));
        const icon = TIER_ICON[t.tier] ?? "";
        return (
          <div className="funnel-row" key={t.sort_order}>
            <div className="f-name">
              {icon} {t.tier}
            </div>
            <div className="f-track">
              <div className="f-fill" style={{ width: `${Math.max(t.pct, 5)}%`, background: color }}>
                <span className="f-num">{fmtCount(t.count_customers)}</span>
              </div>
            </div>
            <div className="f-pct" style={{ color: color === "#253047" ? "var(--t2)" : "var(--goldL)" }}>
              {Number(t.pct).toFixed(0)}%
            </div>
          </div>
        );
      })}
    </div>
  );
}
