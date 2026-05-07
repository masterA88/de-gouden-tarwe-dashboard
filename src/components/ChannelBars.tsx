"use client";

import { useMemo } from "react";
import { useDashRows } from "@/lib/useDashRows";
import { PALETTE_LIST } from "@/lib/format";
import type { ChannelRow } from "@/lib/types";

export default function ChannelBars() {
  const { rows } = useDashRows<ChannelRow>("dash_order_channels", ["yr", "branch_id"]);

  const items = useMemo(() => {
    const totals = new Map<string, number>();
    for (const r of rows) {
      totals.set(r.order_channel, (totals.get(r.order_channel) ?? 0) + Number(r.num_orders));
    }
    const sum = Array.from(totals.values()).reduce((s, v) => s + v, 0) || 1;
    return Array.from(totals.entries())
      .map(([name, value]) => ({ name, pct: (value / sum) * 100 }))
      .sort((a, b) => b.pct - a.pct);
  }, [rows]);

  return (
    <div className="card" style={{ flex: "0 0 auto" }}>
      <div className="ct">Order Channels</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {items.map((it, i) => (
          <div key={it.name} className="bar-row">
            <div className="bar-lbl">{it.name}</div>
            <div className="bar-track">
              <div
                className="bar-fill"
                style={{
                  width: `${it.pct}%`,
                  background: PALETTE_LIST[i % PALETTE_LIST.length],
                }}
              />
            </div>
            <div className="bar-val">{it.pct.toFixed(0)}%</div>
          </div>
        ))}
      </div>
    </div>
  );
}
