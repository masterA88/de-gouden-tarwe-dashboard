"""
Push aggregated JSON files (output of `aggregate_csvs.py`) into the Supabase
`dash_*` and `dim_*` tables created by `supabase/schema.sql`.

Run:
    python sync_to_supabase.py

Required env vars (read from .env.local in the project root):
    NEXT_PUBLIC_SUPABASE_URL
    SUPABASE_SERVICE_ROLE_KEY     # NEVER commit this. Bypasses RLS.
"""
from __future__ import annotations

import json
import os
import sys
from pathlib import Path

from dotenv import load_dotenv
from supabase import Client, create_client

SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent
OUT_DIR = SCRIPT_DIR / "output"

# Load .env.local first (Next.js convention), then fall back to .env.
load_dotenv(PROJECT_ROOT / ".env.local")
load_dotenv(PROJECT_ROOT / ".env")

SUPABASE_URL = os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    sys.exit(
        "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.\n"
        "Copy .env.example to .env.local and fill in the values."
    )

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# Order matches supabase/schema.sql. File stem = table name.
TABLES = [
    "dim_branches",
    "dim_categories",
    "dash_headline",
    "dash_kpis_grain",
    "dash_monthly_revenue",
    "dash_dow",
    "dash_weekly",
    "dash_product_revenue",
    "dash_category_revenue",
    "dash_payment_methods",
    "dash_order_channels",
    "dash_loyalty_funnel",
    "dash_loyalty_revenue",
    "dash_seasonal_heatmap",
    "dash_branch_map",
    "dash_employees_dept",
    "dash_supplier_perf",
    "dash_inventory_alerts",
    "dash_shift_coverage",
]

CHUNK_SIZE = 500   # Supabase REST is happiest with smallish batches


def upload(table: str) -> None:
    path = OUT_DIR / f"{table}.json"
    if not path.exists():
        print(f"  SKIP  {table:30s} (no file at {path.name})")
        return
    with path.open(encoding="utf-8") as f:
        rows = json.load(f)
    if not rows:
        print(f"  EMPTY {table:30s}")
        return

    # Truncate via DELETE (the service-role key bypasses RLS).
    # PostgREST requires a filter on every delete — `IS NOT NULL` on the
    # first key works for every column type since each table's anchor
    # column is the PK (which is NOT NULL by definition).
    anchor_col = next(iter(rows[0].keys()))
    supabase.table(table).delete().not_.is_(anchor_col, "null").execute()

    inserted = 0
    for i in range(0, len(rows), CHUNK_SIZE):
        chunk = rows[i : i + CHUNK_SIZE]
        supabase.table(table).insert(chunk).execute()
        inserted += len(chunk)
    print(f"  OK    {table:30s} {inserted:>6d} rows")


def main() -> None:
    print(f"Syncing to {SUPABASE_URL}\n")
    for table in TABLES:
        upload(table)
    print("\nDone.")


if __name__ == "__main__":
    main()
