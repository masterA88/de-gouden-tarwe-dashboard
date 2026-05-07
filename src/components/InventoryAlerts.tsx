"use client";

import { useMemo } from "react";
import { useDashRows } from "@/lib/useDashRows";
import { useFilters } from "@/lib/filters";
import { PALETTE } from "@/lib/format";
import type { InventoryAlertRow } from "@/lib/types";

export default function InventoryAlerts() {
  const { rows } = useDashRows<InventoryAlertRow>("dash_inventory_alerts");
  const { filters } = useFilters();

  // Aggregate to ingredient level for the active branch (or chain-wide).
  const items = useMemo(() => {
    const scope = filters.branchId === "all"
      ? rows
      : rows.filter((r) => r.branch_id === filters.branchId);
    const byIng = new Map<string, { current: number; min: number }>();
    for (const r of scope) {
      const ent = byIng.get(r.ingredient_name) ?? { current: 0, min: 0 };
      ent.current += Number(r.current_quantity);
      ent.min += Number(r.minimum_quantity);
      byIng.set(r.ingredient_name, ent);
    }
    return Array.from(byIng.entries())
      .map(([name, v]) => ({
        name,
        pct: v.min > 0 ? Math.min(Math.round((v.current / v.min) * 100), 999) : 0,
      }))
      .sort((a, b) => a.pct - b.pct)
      .slice(0, 6);
  }, [rows, filters.branchId]);

  return (
    <div className="card" style={{ flex: "0 0 auto" }}>
      <div className="ct">Inventory Levels</div>
      {items.length === 0 && <div className="skeleton">No inventory data</div>}
      {items.map((it) => {
        const ok = it.pct >= 100;
        const display = Math.min(it.pct, 100);
        const color = ok ? PALETTE.GREEN : PALETTE.RED;
        return (
          <div className="bar-row" key={it.name}>
            <div className="bar-lbl">{it.name}</div>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${display}%`, background: color }} />
            </div>
            <div className="bar-val" style={{ color }}>
              {it.pct}%
            </div>
          </div>
        );
      })}
    </div>
  );
}
