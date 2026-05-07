"""
Aggregate raw De Gouden Tarwe CSVs into the small, pre-aggregated summary tables
that the dashboard needs.

DuckDB-only pipeline — streams the 1.9 GB / 46M-row order_items CSV out-of-core
without loading the join product into memory. No pandas dependency (pandas
import currently hangs on Python 3.14 in this environment).

Inputs : ../bakery_data_csv/*.csv  (relative to repo root)
Outputs: ./output/*.json           (one file per Supabase target table)

Run:
    python aggregate_csvs.py
"""
from __future__ import annotations

import datetime as _dt
import json
import math
from decimal import Decimal
from pathlib import Path

import duckdb

# ---------- paths ---------------------------------------------------------
SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parent.parent          # .../DA/
CSV_DIR = REPO_ROOT / "bakery_data_csv"
OUT_DIR = SCRIPT_DIR / "output"
OUT_DIR.mkdir(exist_ok=True)

COMPLETED = "Voltooid"
CANCELLED = "Geannuleerd"


def _jsonable(v):
    if v is None:
        return None
    if isinstance(v, Decimal):
        return float(v)
    if isinstance(v, float):
        return None if math.isnan(v) else v
    if isinstance(v, (_dt.datetime, _dt.date)):
        return v.isoformat()
    return v


def _rows(cur) -> list[dict]:
    cols = [d[0] for d in cur.description]
    return [dict(zip(cols, (_jsonable(v) for v in row))) for row in cur.fetchall()]


def _save(table: str, rows: list[dict]) -> None:
    path = OUT_DIR / f"{table}.json"
    with path.open("w", encoding="utf-8") as f:
        json.dump(rows, f, ensure_ascii=False, default=str)
    print(f"  {table:30s} {len(rows):>6d} rows  ->  {path.name}", flush=True)


def _csv(name: str) -> str:
    return f"read_csv_auto('{(CSV_DIR / name).as_posix()}', sample_size=-1)"


# ---------- DuckDB connection --------------------------------------------
con = duckdb.connect(":memory:")
con.execute("PRAGMA memory_limit='4GB';")
con.execute("PRAGMA threads=4;")

print("Registering CSV views...", flush=True)
con.execute(f"CREATE OR REPLACE VIEW v_cities      AS SELECT * FROM {_csv('02_cities.csv')}")
con.execute(f"CREATE OR REPLACE VIEW v_branches    AS SELECT * FROM {_csv('03_branches.csv')}")
con.execute(f"CREATE OR REPLACE VIEW v_categories  AS SELECT * FROM {_csv('04_product_categories.csv')}")
con.execute(f"CREATE OR REPLACE VIEW v_products    AS SELECT * FROM {_csv('05_products.csv')}")
con.execute(f"CREATE OR REPLACE VIEW v_suppliers   AS SELECT * FROM {_csv('06_suppliers.csv')}")
con.execute(f"CREATE OR REPLACE VIEW v_ingredients AS SELECT * FROM {_csv('07_ingredients.csv')}")
con.execute(f"CREATE OR REPLACE VIEW v_customers   AS SELECT * FROM {_csv('09_customers.csv')}")
con.execute(f"CREATE OR REPLACE VIEW v_employees   AS SELECT * FROM {_csv('10_employees.csv')}")
con.execute(f"CREATE OR REPLACE VIEW v_shifts      AS SELECT * FROM {_csv('11_employee_shifts.csv')}")
con.execute(f"CREATE OR REPLACE VIEW v_orders      AS SELECT * FROM {_csv('12_orders.csv')}")
con.execute(f"CREATE OR REPLACE VIEW v_items       AS SELECT * FROM {_csv('13_order_items.csv')}")
con.execute(f"CREATE OR REPLACE VIEW v_inventory   AS SELECT * FROM {_csv('14_inventory_stock.csv')}")
con.execute(f"CREATE OR REPLACE VIEW v_po          AS SELECT * FROM {_csv('15_purchase_orders.csv')}")

# Slim "completed orders" table — small enough to hold hot.
print("Building completed-orders lookup...", flush=True)
con.execute(
    """
    CREATE OR REPLACE TABLE t_completed AS
    SELECT
        order_id,
        branch_id,
        customer_id,
        payment_method,
        order_channel,
        total_amount,
        subtotal,
        order_datetime,
        EXTRACT(YEAR  FROM order_datetime)::SMALLINT          AS yr,
        EXTRACT(MONTH FROM order_datetime)::TINYINT           AS mo,
        (EXTRACT(ISODOW FROM order_datetime) - 1)::TINYINT    AS dow,
        EXTRACT(WEEK  FROM order_datetime)::TINYINT           AS wk
    FROM v_orders
    WHERE order_status = $1
    """,
    [COMPLETED],
)

# Joined items + completed orders + product/category — exposed as a streaming
# view so DuckDB never materializes the 46M-row product in memory.
con.execute(
    """
    CREATE OR REPLACE VIEW v_oi AS
    SELECT
        i.order_item_id,
        i.order_id,
        i.product_id,
        i.quantity,
        i.line_total AS revenue,
        i.discount_amount,
        o.branch_id,
        o.customer_id,
        o.yr, o.mo, o.dow, o.wk,
        p.category_id,
        p.product_name,
        c.category_name
    FROM v_items i
    JOIN t_completed o USING (order_id)
    LEFT JOIN v_products p USING (product_id)
    LEFT JOIN v_categories c USING (category_id)
    """
)

latest_year = con.execute("SELECT MAX(yr) FROM t_completed").fetchone()[0]
print(f"  latest year: {latest_year}", flush=True)

print("\nBuilding summary tables...", flush=True)

# 1. Branches
_save("dim_branches", _rows(con.execute(
    """
    SELECT b.branch_id, b.branch_name, b.city_id,
           c.city_name,
           b.latitude, b.longitude,
           b.size_category, b.is_active
    FROM v_branches b
    LEFT JOIN v_cities c USING (city_id)
    ORDER BY b.branch_id
    """
)))

# 2. Categories
_save("dim_categories", _rows(con.execute(
    "SELECT category_id, category_name, is_active FROM v_categories ORDER BY category_id"
)))

# 3. KPIs grain
_save("dash_kpis_grain", _rows(con.execute(
    """
    SELECT yr, branch_id, category_id,
           ROUND(SUM(revenue)::DOUBLE, 2)   AS revenue,
           COUNT(*)                         AS num_items,
           COUNT(DISTINCT order_id)         AS num_orders
    FROM v_oi
    GROUP BY yr, branch_id, category_id
    """
)))

# 4. Monthly
_save("dash_monthly_revenue", _rows(con.execute(
    """
    SELECT yr, mo, branch_id, category_id,
           ROUND(SUM(revenue)::DOUBLE, 2) AS revenue,
           COUNT(DISTINCT order_id)       AS num_orders
    FROM v_oi
    GROUP BY yr, mo, branch_id, category_id
    """
)))

# 5. Day-of-week
_save("dash_dow", _rows(con.execute(
    """
    SELECT yr, branch_id, category_id, dow,
           ROUND(SUM(revenue)::DOUBLE, 2) AS revenue,
           COUNT(DISTINCT order_id)       AS num_orders
    FROM v_oi
    GROUP BY yr, branch_id, category_id, dow
    """
)))

# 6. Weekly (latest year only)
_save("dash_weekly", _rows(con.execute(
    """
    SELECT yr, wk, branch_id, category_id,
           ROUND(SUM(revenue)::DOUBLE, 2) AS revenue,
           COUNT(DISTINCT order_id)       AS num_orders
    FROM v_oi
    WHERE yr = $1
    GROUP BY yr, wk, branch_id, category_id
    """,
    [latest_year],
)))

# 7. Product revenue + YoY trend per product
_save("dash_product_revenue", _rows(con.execute(
    """
    WITH agg AS (
        SELECT yr, branch_id, category_id, product_id,
               ANY_VALUE(product_name)  AS product_name,
               ANY_VALUE(category_name) AS category_name,
               ROUND(SUM(revenue)::DOUBLE, 2) AS revenue,
               SUM(quantity)                  AS qty
        FROM v_oi
        GROUP BY yr, branch_id, category_id, product_id
    ),
    py AS (
        SELECT yr, product_id, SUM(revenue) AS rev
        FROM v_oi
        GROUP BY yr, product_id
    ),
    trend AS (
        SELECT cur.product_id,
               ROUND(((cur.rev - prev.rev) / prev.rev) * 100, 1) AS trend_pct
        FROM py cur
        JOIN py prev
          ON prev.product_id = cur.product_id
         AND prev.yr = cur.yr - 1
         AND prev.rev > 0
        WHERE cur.yr = $1
    )
    SELECT a.yr, a.branch_id, a.category_id, a.product_id,
           a.product_name, a.category_name, a.revenue, a.qty,
           t.trend_pct
    FROM agg a
    LEFT JOIN trend t USING (product_id)
    """,
    [latest_year],
)))

# 8. Category revenue
_save("dash_category_revenue", _rows(con.execute(
    """
    SELECT yr, branch_id, category_id,
           ANY_VALUE(category_name) AS category_name,
           ROUND(SUM(revenue)::DOUBLE, 2) AS revenue
    FROM v_oi
    GROUP BY yr, branch_id, category_id
    """
)))

# 9. Payment methods
_save("dash_payment_methods", _rows(con.execute(
    """
    SELECT yr, branch_id, payment_method,
           COUNT(*)                              AS num_orders,
           ROUND(SUM(total_amount)::DOUBLE, 2)   AS revenue
    FROM t_completed
    GROUP BY yr, branch_id, payment_method
    """
)))

# 10. Order channels
_save("dash_order_channels", _rows(con.execute(
    """
    SELECT yr, branch_id, order_channel,
           COUNT(*)                              AS num_orders,
           ROUND(SUM(total_amount)::DOUBLE, 2)   AS revenue
    FROM t_completed
    GROUP BY yr, branch_id, order_channel
    """
)))

# 11. Loyalty funnel (global)
total_customers, total_members, bronze, silver, gold, platinum = con.execute(
    """
    SELECT
        COUNT(*)                                                  AS total_customers,
        SUM(CASE WHEN is_loyalty_member THEN 1 ELSE 0 END)        AS total_members,
        SUM(CASE WHEN loyalty_tier = 'Brons'   THEN 1 ELSE 0 END) AS bronze,
        SUM(CASE WHEN loyalty_tier = 'Zilver'  THEN 1 ELSE 0 END) AS silver,
        SUM(CASE WHEN loyalty_tier = 'Goud'    THEN 1 ELSE 0 END) AS gold,
        SUM(CASE WHEN loyalty_tier = 'Platina' THEN 1 ELSE 0 END) AS platinum
    FROM v_customers
    """
).fetchone()

def _pct(n: int) -> float:
    return round(n / total_customers * 100, 1) if total_customers else 0.0

_save("dash_loyalty_funnel", [
    {"sort_order": 0, "tier": "All Customers", "count_customers": int(total_customers), "pct": 100.0},
    {"sort_order": 1, "tier": "Members",       "count_customers": int(total_members),   "pct": _pct(total_members)},
    {"sort_order": 2, "tier": "Bronze",        "count_customers": int(bronze),          "pct": _pct(bronze)},
    {"sort_order": 3, "tier": "Silver",        "count_customers": int(silver),          "pct": _pct(silver)},
    {"sort_order": 4, "tier": "Gold",          "count_customers": int(gold),            "pct": _pct(gold)},
    {"sort_order": 5, "tier": "Platinum",      "count_customers": int(platinum),        "pct": _pct(platinum)},
])

# 12. Loyalty revenue per tier (global)
TIER_SORT = {"Non-member": 0, "Bronze": 1, "Silver": 2, "Gold": 3, "Platinum": 4}
loy = _rows(con.execute(
    """
    SELECT
        CASE c.loyalty_tier
            WHEN 'Brons'   THEN 'Bronze'
            WHEN 'Zilver'  THEN 'Silver'
            WHEN 'Goud'    THEN 'Gold'
            WHEN 'Platina' THEN 'Platinum'
            ELSE 'Non-member'
        END AS tier,
        COUNT(*)                                AS num_orders,
        ROUND(AVG(o.total_amount)::DOUBLE, 2)   AS avg_order_value,
        ROUND(SUM(o.total_amount)::DOUBLE, 2)   AS total_revenue
    FROM t_completed o
    LEFT JOIN v_customers c USING (customer_id)
    GROUP BY 1
    """
))
for r in loy:
    r["sort_order"] = TIER_SORT.get(r["tier"], 99)
loy.sort(key=lambda r: r["sort_order"])
_save("dash_loyalty_revenue", loy)

# 13. Seasonal heatmap — top 12 most-seasonal products
_save("dash_seasonal_heatmap", _rows(con.execute(
    """
    WITH prod_month AS (
        SELECT product_id,
               ANY_VALUE(product_name) AS product_name,
               mo,
               SUM(quantity) AS qty
        FROM v_oi
        GROUP BY product_id, mo
    ),
    top_seasonal AS (
        SELECT product_id
        FROM prod_month
        GROUP BY product_id
        ORDER BY MAX(qty)::DOUBLE / NULLIF(AVG(qty), 0) DESC
        LIMIT 12
    )
    SELECT pm.product_id, pm.product_name, pm.mo, pm.qty::BIGINT AS qty
    FROM prod_month pm
    JOIN top_seasonal USING (product_id)
    ORDER BY pm.product_id, pm.mo
    """
)))

# 14. Branch / city map
_save("dash_branch_map", _rows(con.execute(
    """
    WITH per_branch AS (
        SELECT branch_id,
               SUM(total_amount) AS revenue,
               COUNT(*)          AS num_orders
        FROM t_completed
        GROUP BY branch_id
    )
    SELECT c.city_id, c.city_name, c.latitude, c.longitude,
           ROUND(SUM(pb.revenue)::DOUBLE, 2) AS revenue,
           SUM(pb.num_orders)                AS num_orders,
           COUNT(*)                          AS num_branches
    FROM per_branch pb
    JOIN v_branches b USING (branch_id)
    JOIN v_cities   c USING (city_id)
    GROUP BY c.city_id, c.city_name, c.latitude, c.longitude
    """
)))

# 15. Employees by department
_save("dash_employees_dept", _rows(con.execute(
    """
    SELECT department,
           COUNT(*)                                                  AS total_employees,
           SUM(CASE WHEN is_active THEN 1 ELSE 0 END)::INT           AS active_employees,
           ROUND(AVG(monthly_salary)::DOUBLE, 2)                     AS avg_salary
    FROM v_employees
    GROUP BY department
    """
)))

# 16. Supplier performance
_save("dash_supplier_perf", _rows(con.execute(
    """
    SELECT s.supplier_id, s.supplier_name,
           COUNT(p.purchase_order_id)                                                    AS total_orders,
           ROUND(SUM(p.total_amount)::DOUBLE, 2)                                         AS total_value,
           ROUND(AVG(CASE WHEN p.status IN ('Geleverd','Voltooid') THEN 1.0 ELSE 0.0 END) * 100, 1) AS delivery_rate_pct,
           ROUND(AVG(DATE_DIFF('day', p.order_date, p.delivery_date))::DOUBLE, 1)        AS avg_delivery_days
    FROM v_po p
    LEFT JOIN v_suppliers s USING (supplier_id)
    GROUP BY s.supplier_id, s.supplier_name
    ORDER BY total_value DESC
    """
)))

# 17. Inventory alerts
_save("dash_inventory_alerts", _rows(con.execute(
    """
    SELECT i.ingredient_id, ing.ingredient_name,
           i.branch_id, b.branch_name,
           i.current_quantity, i.minimum_quantity,
           ROUND((i.current_quantity / NULLIF(i.minimum_quantity, 0)) * 100)::INT AS fill_pct,
           CASE WHEN i.current_quantity < i.minimum_quantity THEN 'low' ELSE 'ok' END AS status
    FROM v_inventory i
    LEFT JOIN v_ingredients ing USING (ingredient_id)
    LEFT JOIN v_branches    b   USING (branch_id)
    """
)))

# 18. Shift coverage
_save("dash_shift_coverage", _rows(con.execute(
    """
    SELECT shift_type,
           COUNT(*)::INT                                                                 AS total_shifts,
           SUM(CASE WHEN status IN ('Voltooid','Aanwezig','Gewerkt') THEN 1 ELSE 0 END)::INT AS worked_shifts,
           ROUND(
               SUM(CASE WHEN status IN ('Voltooid','Aanwezig','Gewerkt') THEN 1.0 ELSE 0.0 END)
               / NULLIF(COUNT(*), 0) * 100, 1
           ) AS coverage_pct
    FROM v_shifts
    GROUP BY shift_type
    """
)))

# 19. Headline numbers
gross, net, total_o, aov, n_days, ymin, ymax = con.execute(
    """
    SELECT
        ROUND(SUM(total_amount)::DOUBLE, 2) AS gross_revenue,
        ROUND(SUM(subtotal)::DOUBLE, 2)     AS net_revenue,
        COUNT(*)                            AS total_orders,
        ROUND((SUM(total_amount) / NULLIF(COUNT(*), 0))::DOUBLE, 2) AS avg_order_value,
        COUNT(DISTINCT order_datetime::DATE) AS n_days_with_sales,
        MIN(yr) AS data_min_year,
        MAX(yr) AS data_max_year
    FROM t_completed
    """
).fetchone()

cancel_rate = con.execute(
    """
    SELECT ROUND(
        SUM(CASE WHEN order_status = $1 THEN 1.0 ELSE 0.0 END)
        / NULLIF(COUNT(*), 0) * 100, 2
    )
    FROM v_orders
    """,
    [CANCELLED],
).fetchone()[0]

discount_total = con.execute("SELECT ROUND(SUM(discount_amount)::DOUBLE, 2) FROM v_items").fetchone()[0]
n_active = con.execute("SELECT SUM(CASE WHEN is_active THEN 1 ELSE 0 END)::INT FROM v_branches").fetchone()[0]
n_loyalty = con.execute("SELECT SUM(CASE WHEN is_loyalty_member THEN 1 ELSE 0 END)::INT FROM v_customers").fetchone()[0]

avg_per_branch_day = round(float(gross) / max(int(n_active) * int(n_days), 1), 2)

_save("dash_headline", [{
    "id": 1,
    "gross_revenue": float(gross),
    "net_revenue": float(net),
    "total_orders": int(total_o),
    "avg_order_value": float(aov),
    "cancellation_rate_pct": float(cancel_rate),
    "discounts_total": float(discount_total),
    "active_branches": int(n_active),
    "loyalty_members": int(n_loyalty),
    "avg_per_branch_day": avg_per_branch_day,
    "data_min_year": int(ymin),
    "data_max_year": int(ymax),
}])

con.close()
print("\nDone. JSON files written to:", OUT_DIR, flush=True)
