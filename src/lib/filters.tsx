"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Filters } from "./types";

type Ctx = {
  filters: Filters;
  setBranch: (v: Filters["branchId"]) => void;
  setYear: (v: Filters["year"]) => void;
  setCategory: (v: Filters["categoryId"]) => void;
  reset: () => void;
};

const DEFAULTS: Filters = { branchId: "all", year: "all", categoryId: "all" };

const FilterContext = createContext<Ctx | null>(null);

export function FilterProvider({ children }: { children: ReactNode }) {
  const [filters, setFilters] = useState<Filters>(DEFAULTS);

  const setBranch = useCallback(
    (v: Filters["branchId"]) => setFilters((f) => ({ ...f, branchId: v })),
    []
  );
  const setYear = useCallback(
    (v: Filters["year"]) => setFilters((f) => ({ ...f, year: v })),
    []
  );
  const setCategory = useCallback(
    (v: Filters["categoryId"]) => setFilters((f) => ({ ...f, categoryId: v })),
    []
  );
  const reset = useCallback(() => setFilters(DEFAULTS), []);

  const value = useMemo(
    () => ({ filters, setBranch, setYear, setCategory, reset }),
    [filters, setBranch, setYear, setCategory, reset]
  );

  return <FilterContext.Provider value={value}>{children}</FilterContext.Provider>;
}

export function useFilters(): Ctx {
  const ctx = useContext(FilterContext);
  if (!ctx) throw new Error("useFilters must be used inside <FilterProvider>");
  return ctx;
}

/**
 * Build the WHERE-equivalent .eq() chain for a Supabase query based on
 * the active filters. Pass the filterable columns the table supports.
 *
 *     const q = supabase.from("dash_monthly_revenue").select("*");
 *     applyFilters(q, filters, ["yr", "branch_id", "category_id"]);
 */
type Filterable = "yr" | "branch_id" | "category_id";
type Builder = {
  eq: (col: string, val: number | string) => Builder;
};

export function applyFilters<B extends Builder>(
  query: B,
  filters: Filters,
  cols: Filterable[]
): B {
  let q: Builder = query;
  if (cols.includes("yr") && filters.year !== "all") {
    q = q.eq("yr", filters.year);
  }
  if (cols.includes("branch_id") && filters.branchId !== "all") {
    q = q.eq("branch_id", filters.branchId);
  }
  if (cols.includes("category_id") && filters.categoryId !== "all") {
    q = q.eq("category_id", filters.categoryId);
  }
  return q as B;
}
