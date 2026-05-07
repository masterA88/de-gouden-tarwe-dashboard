"use client";

import { useMemo } from "react";
import { useDashRows } from "@/lib/useDashRows";
import { fmtEuro } from "@/lib/format";
import type { ProductRevenue } from "@/lib/types";

export default function Top10Products() {
  const { rows, loading } = useDashRows<ProductRevenue>(
    "dash_product_revenue",
    ["yr", "branch_id", "category_id"]
  );

  const top = useMemo(() => {
    const acc = new Map<number, ProductRevenue>();
    for (const r of rows) {
      const ent = acc.get(r.product_id);
      if (ent) {
        ent.revenue = Number(ent.revenue) + Number(r.revenue);
        ent.qty = Number(ent.qty) + Number(r.qty);
      } else {
        acc.set(r.product_id, { ...r });
      }
    }
    return Array.from(acc.values())
      .sort((a, b) => Number(b.revenue) - Number(a.revenue))
      .slice(0, 10);
  }, [rows]);

  const trendPill = (n: number | null) => {
    if (n == null) return "pill-b";
    if (n >= 20) return "pill-au";
    if (n >= 0) return "pill-g";
    return "pill-r";
  };
  const trendText = (n: number | null) =>
    n == null ? "—" : (n >= 0 ? "+" : "") + n.toFixed(0) + "%";

  return (
    <div className="card c-top10">
      <div className="ct">Top 10 Products — Revenue</div>
      <div className="scrollable">
        <table className="mini-tbl">
          <thead>
            <tr>
              <th>#</th>
              <th>Product</th>
              <th>Cat.</th>
              <th>Revenue</th>
              <th>YoY</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={5} className="skeleton">
                  Loading…
                </td>
              </tr>
            )}
            {top.map((p, i) => (
              <tr key={p.product_id}>
                <td className="rank">{i + 1}</td>
                <td
                  style={{
                    fontWeight: 500,
                    maxWidth: 110,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {p.product_name}
                </td>
                <td>
                  <span className="pill pill-b">{p.category_name}</span>
                </td>
                <td style={{ fontFamily: "'DM Mono',monospace", fontSize: 9 }}>
                  {fmtEuro(Number(p.revenue))}
                </td>
                <td>
                  <span className={`pill ${trendPill(p.trend_pct)}`}>
                    {trendText(p.trend_pct)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
