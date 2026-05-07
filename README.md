# De Gouden Tarwe — Interactive Dashboard

Next.js 14 + Supabase implementation of the De Gouden Tarwe analytics
dashboard. Follows the **Option A + C** path described in
`../DASHBOARD_DEPLOYMENT_STRATEGY.md`: only the small pre-aggregated tables
needed by the dashboard live in Supabase; the 70M-row raw dataset stays local.

```
   bakery_data_csv/                    Supabase (Postgres)              Vercel
   ┌──────────────┐  aggregate_csvs   ┌────────────────────┐  REST    ┌─────────────┐
   │ 24 raw CSVs  │ ─────────────────>│ dim_*  +  dash_*   │ <───────│ Next.js app │
   │ ~70M rows    │  sync_to_supabase │ tables (~10k rows) │  filter │ (this repo) │
   └──────────────┘                   └────────────────────┘         └─────────────┘
```

---

## What you get

- **Dark/gold UI** ported from `../De Gouden Tarwe Dashboard.html` (1:1 layout)
- **5 KPI cards**, **gauge**, **monthly revenue line**, **DOW bars**,
  **weekly combo**, **top-10 products**, **seasonal heatmap**, **loyalty
  funnel + tier AOV**, **payment donut**, **channel bars**, **branch map of
  the Netherlands**, **employees / suppliers / inventory / shifts / activity**
- **3 live filters** (Branch · Year · Category) that drive Supabase queries
  via `WHERE` clauses on dimensional summary tables

---

## Prerequisites

- Node.js 18.17+ and npm
- Python 3.10+
- A free Supabase project (https://supabase.com — Settings → API gives you the URL and keys)

---

## 1. One-time setup

```powershell
# from this folder (dashboard-app/)
npm install

python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r scripts\requirements.txt
```

Copy the env template and fill in your Supabase project values:

```powershell
copy .env.example .env.local
notepad .env.local
```

You need:

| Variable | Where to find it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Settings → API → anon/public |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API → service_role (**never commit**) |

---

## 2. Create the Supabase schema

Open the Supabase **SQL Editor** and paste the contents of
[supabase/schema.sql](supabase/schema.sql). Run it once. It:

1. Drops + recreates the `dash_*` and `dim_*` tables
2. Enables Row-Level Security on every table
3. Adds an `anon read` policy so the Next.js client can `SELECT` (writes are
   blocked unless you use the service-role key)

---

## 3. Aggregate the CSVs

```powershell
python scripts\aggregate_csvs.py
```

Reads `../bakery_data_csv/*.csv`, writes one JSON file per Supabase table
into `scripts/output/`. The whole dataset shrinks from ~70M rows to ~10k.

---

## 4. Push the aggregates to Supabase

```powershell
python scripts\sync_to_supabase.py
```

Truncates each `dash_*` / `dim_*` table and re-inserts the JSON in 500-row
batches. Takes <1 minute over a normal connection. Re-run any time the
underlying CSVs change.

---

## 5. Run the dashboard

```powershell
npm run dev
```

Open <http://localhost:3000>. The TopBar pulls branch / category / year
options straight from the Supabase dimension tables, so the filters always
match what's actually in your data.

---

## 6. Deploy to Vercel

```powershell
npm i -g vercel
vercel
```

In the Vercel project settings, add the same env vars as in `.env.local`:
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`. **Do not** add
the service-role key to Vercel — it is only used by the local sync script.

---

## How filters work end-to-end

```
TopBar  ──setBranch/setYear/setCategory──>  FilterContext (React)
                                            │
                                            ▼
                                useDashRows(table, ["yr","branch_id",...])
                                            │
                                            ▼
                          supabase.from(table).select("*").eq("yr",2024).eq("branch_id",3)
                                            │
                                            ▼
                                Supabase Postgres + RLS read policy
```

Each chart component declares which dimensions it can be sliced by; tables
that aren't filterable (e.g. `dash_employees_dept`, `dash_branch_map`) just
omit the filter cols.

---

## File map

```
dashboard-app/
├── README.md                       you are here
├── .env.example                    env template
├── package.json / tsconfig / next.config
├── supabase/
│   └── schema.sql                  Postgres DDL + RLS policies
├── scripts/
│   ├── requirements.txt
│   ├── aggregate_csvs.py           CSV ──> JSON aggregates
│   ├── sync_to_supabase.py         JSON ──> Supabase tables
│   └── output/                     gitignored, generated
└── src/
    ├── app/
    │   ├── globals.css             theme ported from original HTML
    │   ├── layout.tsx
    │   └── page.tsx                dashboard composition
    ├── lib/
    │   ├── supabase.ts             browser-safe client (anon key)
    │   ├── filters.tsx             FilterContext + applyFilters()
    │   ├── useDashRows.ts          generic Supabase fetch hook
    │   ├── chartDefaults.ts        Chart.js dark theme defaults
    │   ├── format.ts               € / count / pct formatters + palette
    │   └── types.ts                row shapes for every dash_* table
    └── components/                 one file per dashboard card
        ├── TopBar.tsx              header + filter bar
        ├── KpiStrip.tsx
        ├── RevenueGauge.tsx
        ├── CategoryBars.tsx
        ├── PaymentDonut.tsx
        ├── ChannelBars.tsx
        ├── KeyStats.tsx
        ├── LoyaltyFunnel.tsx
        ├── ShiftCoverage.tsx
        ├── InventoryAlerts.tsx
        ├── ActivityFeed.tsx
        ├── RevenueChart.tsx
        ├── DowChart.tsx
        ├── WeeklyChart.tsx
        ├── Top10Products.tsx
        ├── SeasonalHeatmap.tsx
        ├── LoyaltyTierChart.tsx
        ├── BranchMap.tsx
        ├── EmployeesChart.tsx
        └── SupplierChart.tsx
```

---

## Refresh strategy

The strategy doc lays out three options; this project supports all three:

| Strategy | How |
|---|---|
| **Manual** | Re-run `aggregate_csvs.py` + `sync_to_supabase.py` whenever the CSVs change |
| **Scheduled** | Wrap both scripts in a GitHub Actions workflow (template in the strategy doc) |
| **On-demand** | Add a Vercel API route that runs the sync — only viable if your raw data is in cloud Postgres, not local CSVs |

For a portfolio demo, the manual flow is the right starting point.
