"use client";

import { useMemo, useState } from "react";
import { useDashRows } from "@/lib/useDashRows";
import { fmtEuro, PALETTE } from "@/lib/format";
import type { BranchMapRow } from "@/lib/types";

// Stylized Netherlands outline (matches the design's hand-drawn look).
const NL_PATH =
  "M75,20 L90,15 L130,10 L165,18 L195,30 L220,50 L240,80 L245,110 L250,140 " +
  "L255,160 L260,185 L250,210 L240,230 L225,245 L200,260 L175,280 L155,295 " +
  "L140,310 L130,330 L125,355 L115,370 L100,380 L80,375 L60,360 L50,340 " +
  "L45,315 L40,290 L35,260 L30,235 L28,210 L30,185 L35,160 L40,135 " +
  "L45,110 L50,85 L55,60 L65,35 Z";
const NL_PATH_2 =
  "M155,295 L175,290 L195,285 L215,280 L235,285 L250,295 L260,310 " +
  "L255,325 L240,340 L220,350 L195,355 L170,352 L155,345 L145,330 L140,310 Z";

// Lat/lon bounds covering Netherlands
const L0 = 50.7, L1 = 53.6, LO0 = 3.8, LO1 = 7.2;
function project(lat: number, lon: number) {
  return {
    x: ((lon - LO0) / (LO1 - LO0)) * 246 + 27,
    y: ((L1 - lat) / (L1 - L0)) * 352 + 20,
  };
}

export default function BranchMap() {
  const { rows } = useDashRows<BranchMapRow>("dash_branch_map");
  const [tip, setTip] = useState<{ x: number; y: number; html: string } | null>(null);

  const { items, maxR } = useMemo(() => {
    const arr = rows
      .filter((r) => r.latitude != null && r.longitude != null)
      .map((r) => ({
        ...r,
        revenue: Number(r.revenue),
        ...project(Number(r.latitude), Number(r.longitude)),
      }));
    const maxR = Math.max(1, ...arr.map((r) => r.revenue));
    return { items: arr, maxR };
  }, [rows]);

  return (
    <div className="card c-map">
      <div className="ct">Branch Locations — Netherlands</div>
      <div
        className="map-wrap"
        onMouseLeave={() => setTip(null)}
      >
        <svg viewBox="0 0 300 400" style={{ width: "100%", height: "100%" }}>
          <path d={NL_PATH} fill="rgba(37,48,71,0.5)" stroke="rgba(37,48,71,0.9)" strokeWidth={1.5} />
          <path d={NL_PATH_2} fill="rgba(37,48,71,0.5)" stroke="rgba(37,48,71,0.9)" strokeWidth={1.5} />
          {items.map((c) => {
            const r = 4 + (c.revenue / maxR) * 10;
            return (
              <g key={c.city_id}>
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={r}
                  fill={PALETTE.GOLD}
                  opacity={0.85}
                  style={{
                    cursor: "pointer",
                    filter: "drop-shadow(0 0 3px rgba(200,150,62,.5))",
                    transition: "opacity .15s",
                  }}
                  onMouseEnter={(e) => {
                    const rect = (e.currentTarget.ownerSVGElement!.parentElement as HTMLElement).getBoundingClientRect();
                    setTip({
                      x: e.clientX - rect.left + 8,
                      y: e.clientY - rect.top - 40,
                      html: `<strong style="color:var(--goldL)">${c.city_name}</strong><br>Revenue: ${fmtEuro(c.revenue)}<br>Branches: ${c.num_branches}`,
                    });
                  }}
                  onMouseMove={(e) => {
                    if (!tip) return;
                    const rect = (e.currentTarget.ownerSVGElement!.parentElement as HTMLElement).getBoundingClientRect();
                    setTip({
                      x: e.clientX - rect.left + 8,
                      y: e.clientY - rect.top - 40,
                      html: tip.html,
                    });
                  }}
                />
                {c.revenue > maxR * 0.25 && (
                  <text
                    x={c.x + r + 2}
                    y={c.y + 3}
                    fontSize={8}
                    fill="#8b95a8"
                    fontFamily="DM Sans, sans-serif"
                  >
                    {c.city_name}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        {tip && (
          <div
            className="map-tip"
            style={{ opacity: 1, left: tip.x, top: tip.y }}
            dangerouslySetInnerHTML={{ __html: tip.html }}
          />
        )}
      </div>
    </div>
  );
}
