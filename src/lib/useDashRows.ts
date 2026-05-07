"use client";

import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { applyFilters, useFilters } from "./filters";
import type { Filters } from "./types";

type Filterable = "yr" | "branch_id" | "category_id";

/**
 * Generic loader: subscribes to filter changes and returns rows from
 * the given table. `filterCols` controls which dimensions of the active
 * filter are pushed down as WHERE clauses.
 */
export function useDashRows<T>(
  table: string,
  filterCols: Filterable[] = [],
  selectCols: string = "*"
): { rows: T[]; loading: boolean; filters: Filters } {
  const { filters } = useFilters();
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const baseQuery = supabase.from(table).select(selectCols);
    const q = applyFilters(baseQuery, filters, filterCols);
    q.then(({ data, error }) => {
      if (cancelled) return;
      if (error) {
        console.error(`[useDashRows] ${table}`, error.message);
        setRows([]);
      } else {
        setRows((data ?? []) as unknown as T[]);
      }
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [table, selectCols, filterCols.join(","), filters.year, filters.branchId, filters.categoryId]);

  return { rows, loading, filters };
}
