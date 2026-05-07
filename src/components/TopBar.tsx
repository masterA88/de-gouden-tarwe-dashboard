"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useFilters } from "@/lib/filters";
import type { DimBranch, DimCategory } from "@/lib/types";

export default function TopBar() {
  const { filters, setBranch, setYear, setCategory, reset } = useFilters();
  const [branches, setBranches] = useState<DimBranch[]>([]);
  const [categories, setCategories] = useState<DimCategory[]>([]);
  const [years, setYears] = useState<number[]>([]);
  const [clock, setClock] = useState("--:--:--");

  useEffect(() => {
    (async () => {
      const [b, c, h] = await Promise.all([
        supabase.from("dim_branches").select("*").order("city_name").order("branch_name"),
        supabase.from("dim_categories").select("*").order("category_id"),
        supabase.from("dash_headline").select("data_min_year,data_max_year").maybeSingle(),
      ]);
      setBranches((b.data ?? []) as DimBranch[]);
      setCategories((c.data ?? []) as DimCategory[]);
      if (h.data) {
        const lo = h.data.data_min_year ?? 2019;
        const hi = h.data.data_max_year ?? 2024;
        setYears(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i));
      }
    })();
  }, []);

  useEffect(() => {
    const tick = () => {
      const n = new Date();
      setClock(
        n.toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) +
          " · " +
          n.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const branchVal = filters.branchId === "all" ? "all" : String(filters.branchId);
  const yearVal = filters.year === "all" ? "all" : String(filters.year);
  const catVal = filters.categoryId === "all" ? "all" : String(filters.categoryId);

  return (
    <header className="topbar">
      <div className="logo">🌾</div>
      <div>
        <div className="brand">De Gouden Tarwe</div>
        <div className="brand-sub">Dutch Bakery Chain — Analytics</div>
      </div>
      <div className="sep" />
      <div className="filters">
        <span className="flbl">Branch</span>
        <select
          className="f"
          value={branchVal}
          onChange={(e) =>
            setBranch(e.target.value === "all" ? "all" : Number(e.target.value))
          }
        >
          <option value="all">All Branches</option>
          {branches.map((b) => (
            <option key={b.branch_id} value={b.branch_id}>
              {b.branch_name}
            </option>
          ))}
        </select>

        <span className="flbl">Year</span>
        <select
          className="f"
          value={yearVal}
          onChange={(e) =>
            setYear(e.target.value === "all" ? "all" : Number(e.target.value))
          }
        >
          <option value="all">All Years</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>

        <span className="flbl">Category</span>
        <select
          className="f"
          value={catVal}
          onChange={(e) =>
            setCategory(e.target.value === "all" ? "all" : Number(e.target.value))
          }
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.category_id} value={c.category_id}>
              {c.category_name}
            </option>
          ))}
        </select>

        <button className="btn-reset" onClick={reset}>↺ Reset</button>
      </div>
      <div className="sep" />
      <div className="clock">{clock}</div>
    </header>
  );
}
