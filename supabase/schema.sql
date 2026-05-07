-- ============================================================================
-- De Gouden Tarwe — Dashboard summary schema
--
-- Run this once in the Supabase SQL Editor (or `psql`) for a fresh project.
-- Tables are pre-aggregated from raw bakery CSVs; total size < 5 MB.
--
-- Filterable tables include the dimensional columns (yr / branch_id /
-- category_id) so the Next.js app can drive Branch / Year / Category
-- filters with simple WHERE clauses.
--
-- IMPORTANT: this schema is dropped and recreated on every run. Do not
-- store anything else in these tables.
-- ============================================================================

-- ---- Drop in dependency-safe order ----------------------------------------
DROP TABLE IF EXISTS dash_headline             CASCADE;
DROP TABLE IF EXISTS dash_kpis_grain           CASCADE;
DROP TABLE IF EXISTS dash_monthly_revenue      CASCADE;
DROP TABLE IF EXISTS dash_dow                  CASCADE;
DROP TABLE IF EXISTS dash_weekly               CASCADE;
DROP TABLE IF EXISTS dash_product_revenue      CASCADE;
DROP TABLE IF EXISTS dash_category_revenue     CASCADE;
DROP TABLE IF EXISTS dash_payment_methods      CASCADE;
DROP TABLE IF EXISTS dash_order_channels       CASCADE;
DROP TABLE IF EXISTS dash_loyalty_funnel       CASCADE;
DROP TABLE IF EXISTS dash_loyalty_revenue      CASCADE;
DROP TABLE IF EXISTS dash_seasonal_heatmap     CASCADE;
DROP TABLE IF EXISTS dash_branch_map           CASCADE;
DROP TABLE IF EXISTS dash_employees_dept       CASCADE;
DROP TABLE IF EXISTS dash_supplier_perf        CASCADE;
DROP TABLE IF EXISTS dash_inventory_alerts     CASCADE;
DROP TABLE IF EXISTS dash_shift_coverage       CASCADE;
DROP TABLE IF EXISTS dim_branches              CASCADE;
DROP TABLE IF EXISTS dim_categories            CASCADE;

-- ---- Dimension lookups (filter dropdowns) ---------------------------------
CREATE TABLE dim_branches (
    branch_id      INT PRIMARY KEY,
    branch_name    TEXT NOT NULL,
    city_id        INT,
    city_name      TEXT,
    latitude       NUMERIC(9,5),
    longitude      NUMERIC(9,5),
    size_category  TEXT,
    is_active      BOOLEAN
);

CREATE TABLE dim_categories (
    category_id   INT PRIMARY KEY,
    category_name TEXT NOT NULL,
    is_active     BOOLEAN
);

-- ---- Headline / "key stats" (single row) ----------------------------------
CREATE TABLE dash_headline (
    id                    INT PRIMARY KEY DEFAULT 1,
    gross_revenue         NUMERIC(14,2),
    net_revenue           NUMERIC(14,2),
    total_orders          BIGINT,
    avg_order_value       NUMERIC(10,2),
    cancellation_rate_pct NUMERIC(5,2),
    discounts_total       NUMERIC(14,2),
    active_branches       INT,
    loyalty_members       INT,
    avg_per_branch_day    NUMERIC(12,2),
    data_min_year         INT,
    data_max_year         INT
);

-- ---- KPI grain (filter-aware totals) --------------------------------------
CREATE TABLE dash_kpis_grain (
    yr           INT,
    branch_id    INT,
    category_id  INT,
    revenue      NUMERIC(14,2),
    num_items    BIGINT,
    num_orders   BIGINT,
    PRIMARY KEY (yr, branch_id, category_id)
);

-- ---- Monthly revenue trend ------------------------------------------------
CREATE TABLE dash_monthly_revenue (
    yr           INT,
    mo           INT,
    branch_id    INT,
    category_id  INT,
    revenue      NUMERIC(14,2),
    num_orders   BIGINT,
    PRIMARY KEY (yr, mo, branch_id, category_id)
);

-- ---- Day-of-week --------------------------------------------------------
CREATE TABLE dash_dow (
    yr           INT,
    branch_id    INT,
    category_id  INT,
    dow          INT,    -- 0=Mon ... 6=Sun
    revenue      NUMERIC(14,2),
    num_orders   BIGINT,
    PRIMARY KEY (yr, branch_id, category_id, dow)
);

-- ---- Weekly combo (latest year only) --------------------------------------
CREATE TABLE dash_weekly (
    yr           INT,
    wk           INT,
    branch_id    INT,
    category_id  INT,
    revenue      NUMERIC(14,2),
    num_orders   BIGINT,
    PRIMARY KEY (yr, wk, branch_id, category_id)
);

-- ---- Product revenue (top-N derived in app) -------------------------------
CREATE TABLE dash_product_revenue (
    yr            INT,
    branch_id     INT,
    category_id   INT,
    product_id    INT,
    product_name  TEXT,
    category_name TEXT,
    revenue       NUMERIC(14,2),
    qty           BIGINT,
    trend_pct     NUMERIC(7,1),
    PRIMARY KEY (yr, branch_id, category_id, product_id)
);

-- ---- Category revenue -----------------------------------------------------
CREATE TABLE dash_category_revenue (
    yr            INT,
    branch_id     INT,
    category_id   INT,
    category_name TEXT,
    revenue       NUMERIC(14,2),
    PRIMARY KEY (yr, branch_id, category_id)
);

-- ---- Payment methods ------------------------------------------------------
CREATE TABLE dash_payment_methods (
    yr             INT,
    branch_id      INT,
    payment_method TEXT,
    num_orders     BIGINT,
    revenue        NUMERIC(14,2),
    PRIMARY KEY (yr, branch_id, payment_method)
);

-- ---- Order channels -------------------------------------------------------
CREATE TABLE dash_order_channels (
    yr            INT,
    branch_id     INT,
    order_channel TEXT,
    num_orders    BIGINT,
    revenue       NUMERIC(14,2),
    PRIMARY KEY (yr, branch_id, order_channel)
);

-- ---- Loyalty (global) -----------------------------------------------------
CREATE TABLE dash_loyalty_funnel (
    sort_order      INT PRIMARY KEY,
    tier            TEXT,
    count_customers INT,
    pct             NUMERIC(5,1)
);

CREATE TABLE dash_loyalty_revenue (
    sort_order      INT PRIMARY KEY,
    tier            TEXT,
    num_orders      BIGINT,
    avg_order_value NUMERIC(10,2),
    total_revenue   NUMERIC(14,2)
);

-- ---- Seasonal heatmap (global) --------------------------------------------
CREATE TABLE dash_seasonal_heatmap (
    product_id   INT,
    product_name TEXT,
    mo           INT,
    qty          BIGINT,
    PRIMARY KEY (product_id, mo)
);

-- ---- Branch / city map (global) -------------------------------------------
CREATE TABLE dash_branch_map (
    city_id       INT PRIMARY KEY,
    city_name     TEXT,
    latitude      NUMERIC(9,5),
    longitude     NUMERIC(9,5),
    revenue       NUMERIC(14,2),
    num_orders    BIGINT,
    num_branches  INT
);

-- ---- Employees by department ----------------------------------------------
CREATE TABLE dash_employees_dept (
    department       TEXT PRIMARY KEY,
    total_employees  INT,
    active_employees INT,
    avg_salary       NUMERIC(10,2)
);

-- ---- Supplier performance -------------------------------------------------
CREATE TABLE dash_supplier_perf (
    supplier_id       INT PRIMARY KEY,
    supplier_name     TEXT,
    total_orders      INT,
    total_value       NUMERIC(14,2),
    delivery_rate_pct NUMERIC(5,1),
    avg_delivery_days NUMERIC(5,1)
);

-- ---- Inventory alerts (per ingredient x branch) ---------------------------
CREATE TABLE dash_inventory_alerts (
    ingredient_id    INT,
    ingredient_name  TEXT,
    branch_id        INT,
    branch_name      TEXT,
    current_quantity NUMERIC(10,2),
    minimum_quantity NUMERIC(10,2),
    fill_pct         INT,
    status           TEXT,
    PRIMARY KEY (ingredient_id, branch_id)
);

-- ---- Shift coverage -------------------------------------------------------
CREATE TABLE dash_shift_coverage (
    shift_type    TEXT PRIMARY KEY,
    total_shifts  INT,
    worked_shifts INT,
    coverage_pct  NUMERIC(5,1)
);

-- ============================================================================
-- Row-Level Security: allow anonymous (browser) clients to SELECT everything
-- in the dash_* and dim_* tables. Writes are blocked because the sync script
-- uses the service-role key, which bypasses RLS by design.
-- ============================================================================
DO $$
DECLARE r RECORD;
BEGIN
    FOR r IN
        SELECT tablename FROM pg_tables
        WHERE schemaname = 'public'
          AND (tablename LIKE 'dash_%' OR tablename LIKE 'dim_%')
    LOOP
        EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', r.tablename);
        EXECUTE format(
            'DROP POLICY IF EXISTS "anon read" ON %I; '
            'CREATE POLICY "anon read" ON %I FOR SELECT USING (true);',
            r.tablename, r.tablename
        );
    END LOOP;
END $$;
