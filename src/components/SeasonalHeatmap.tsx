"use client";

import { useMemo } from "react";
import { useDashRows } from "@/lib/useDashRows";
import { MONTH_LABELS } from "@/lib/format";
import type { SeasonalRow } from "@/lib/types";

function color(v: number) {
  // v in [0, 1]
  const r = Math.round(200 * v + 30 * (1 - v));
  const g = Math.round(150 * v + 50 * (1 - v));
  const b = Math.round(62 * v + 70 * (1 - v));
  return `rgba(${r},${g},${b},${0.15 + v * 0.75})`;
}

export default function SeasonalHeatmap() {
  const { rows } = useDashRows<SeasonalRow>("dash_seasonal_heatmap");

  const { products, valueFor } = useMemo(() => {
    // group by product, normalize each row to [0,1] of its own peak
    const byProd = new Map<string, Map<number, number>>();
    for (const r of rows) {
      const m = byProd.get(r.product_name) ?? new Map<number, number>();
      m.set(r.mo, Number(r.qty));
      byProd.set(r.product_name, m);
    }
    const prods = Array.from(byProd.keys());
    const norm = new Map<string, Map<number, number>>();
    for (const [p, m] of byProd) {
      const max = Math.max(...m.values()) || 1;
      const n = new Map<number, number>();
      for (const [mo, q] of m) n.set(mo, q / max);
      norm.set(p, n);
    }
    return {
      products: prods,
      valueFor: (p: string, mo: number) => norm.get(p)?.get(mo) ?? 0,
    };
  }, [rows]);

  return (
    <div className="card c-heat">
      <div className="ct">Seasonal Heatmap — Monthly Sales</div>
      <div className="scrollable">
        <div className="heat-grid">
          <div style={{ color: "var(--t3)" }}>Product</div>
          {MONTH_LABELS.map((m) => (
            <div
              key={m}
              style={{ textAlign: "center", color: "var(--t3)", fontFamily: "'DM Mono',monospace" }}
            >
              {m}
            </div>
          ))}
          {products.map((p) => (
            <ProductRow key={p} name={p} valueFor={valueFor} />
          ))}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            marginTop: 6,
            fontSize: 8,
            color: "var(--t3)",
          }}
        >
          Low{" "}
          {[0.1, 0.3, 0.5, 0.7, 0.9, 1.0].map((v) => (
            <div
              key={v}
              style={{ width: 14, height: 7, borderRadius: 1, background: color(v) }}
            />
          ))}{" "}
          Peak
        </div>
      </div>
    </div>
  );
}

function ProductRow({
  name,
  valueFor,
}: {
  name: string;
  valueFor: (p: string, mo: number) => number;
}) {
  return (
    <>
      <div className="heat-row-lbl">{name}</div>
      {Array.from({ length: 12 }, (_, i) => i + 1).map((mo) => {
        const v = valueFor(name, mo);
        return (
          <div
            key={mo}
            className="heat-cell"
            style={{ background: color(v) }}
            title={`${name} — ${MONTH_LABELS[mo - 1]}: ${(v * 100).toFixed(0)}% of peak`}
          />
        );
      })}
    </>
  );
}
