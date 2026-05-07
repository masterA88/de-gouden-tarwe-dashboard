"use client";

import { useEffect, useState } from "react";
import { PALETTE } from "@/lib/format";

// Stylized live feed. Real-time order events are out of scope for the
// pre-aggregated summary tables; this card mirrors the design's intent.
const SEED = [
  { txt: "New Order", sub: "Apple Pie ×2 — Amsterdam", c: PALETTE.GOLD },
  { txt: "Catering Request", sub: "Office delivery · Breda", c: PALETTE.PURPLE },
  { txt: "New Product Active", sub: "Seasonal: Bossche Bol", c: PALETTE.GREEN },
  { txt: "Refund Processed", sub: "Order #GT-2024-18422", c: PALETTE.RED },
  { txt: "Loyalty Upgrade", sub: "Customer → Platinum", c: PALETTE.GOLD },
  { txt: "New Customer", sub: "Registered via website", c: PALETTE.BLUE },
  { txt: "Stock Alert", sub: "Cream low — Rotterdam 2", c: PALETTE.RED },
  { txt: "Payroll Done", sub: "November wages processed", c: PALETTE.GREEN },
];

function fmtTime(d: Date) {
  return d.toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" });
}

export default function ActivityFeed() {
  const [base, setBase] = useState<Date | null>(null);
  useEffect(() => setBase(new Date()), []);

  return (
    <div className="card" style={{ flex: 1 }}>
      <div className="ct">Recent Activity</div>
      <div className="scrollable">
        {base &&
          SEED.map((a, i) => {
            const t = new Date(base.getTime() - i * 22 * 60_000);
            return (
              <div className="act-item" key={i}>
                <div className="act-time">{fmtTime(t)}</div>
                <div className="act-dot" style={{ background: a.c }} />
                <div>
                  <div className="act-text">{a.txt}</div>
                  <div className="act-sub">{a.sub}</div>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}
