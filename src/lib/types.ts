// Row shapes returned from Supabase. Mirror supabase/schema.sql.

export type Filters = {
  branchId: number | "all";
  year: number | "all";
  categoryId: number | "all";
};

export type DimBranch = {
  branch_id: number;
  branch_name: string;
  city_id: number | null;
  city_name: string | null;
  latitude: number | null;
  longitude: number | null;
  size_category: string | null;
  is_active: boolean | null;
};

export type DimCategory = {
  category_id: number;
  category_name: string;
  is_active: boolean | null;
};

export type Headline = {
  id: number;
  gross_revenue: number;
  net_revenue: number;
  total_orders: number;
  avg_order_value: number;
  cancellation_rate_pct: number;
  discounts_total: number;
  active_branches: number;
  loyalty_members: number;
  avg_per_branch_day: number;
  data_min_year: number;
  data_max_year: number;
};

export type KpiGrain = {
  yr: number;
  branch_id: number;
  category_id: number;
  revenue: number;
  num_items: number;
  num_orders: number;
};

export type MonthlyRevenue = {
  yr: number;
  mo: number;
  branch_id: number;
  category_id: number;
  revenue: number;
  num_orders: number;
};

export type DowRow = {
  yr: number;
  branch_id: number;
  category_id: number;
  dow: number;
  revenue: number;
  num_orders: number;
};

export type WeeklyRow = {
  yr: number;
  wk: number;
  branch_id: number;
  category_id: number;
  revenue: number;
  num_orders: number;
};

export type ProductRevenue = {
  yr: number;
  branch_id: number;
  category_id: number;
  product_id: number;
  product_name: string;
  category_name: string;
  revenue: number;
  qty: number;
  trend_pct: number | null;
};

export type CategoryRevenue = {
  yr: number;
  branch_id: number;
  category_id: number;
  category_name: string;
  revenue: number;
};

export type PaymentRow = {
  yr: number;
  branch_id: number;
  payment_method: string;
  num_orders: number;
  revenue: number;
};

export type ChannelRow = {
  yr: number;
  branch_id: number;
  order_channel: string;
  num_orders: number;
  revenue: number;
};

export type LoyaltyFunnelRow = {
  sort_order: number;
  tier: string;
  count_customers: number;
  pct: number;
};

export type LoyaltyRevenueRow = {
  sort_order: number;
  tier: string;
  num_orders: number;
  avg_order_value: number;
  total_revenue: number;
};

export type SeasonalRow = {
  product_id: number;
  product_name: string;
  mo: number;
  qty: number;
};

export type BranchMapRow = {
  city_id: number;
  city_name: string;
  latitude: number;
  longitude: number;
  revenue: number;
  num_orders: number;
  num_branches: number;
};

export type EmployeeDeptRow = {
  department: string;
  total_employees: number;
  active_employees: number;
  avg_salary: number;
};

export type SupplierPerfRow = {
  supplier_id: number;
  supplier_name: string;
  total_orders: number;
  total_value: number;
  delivery_rate_pct: number;
  avg_delivery_days: number;
};

export type InventoryAlertRow = {
  ingredient_id: number;
  ingredient_name: string;
  branch_id: number;
  branch_name: string;
  current_quantity: number;
  minimum_quantity: number;
  fill_pct: number;
  status: "ok" | "low";
};

export type ShiftCoverageRow = {
  shift_type: string;
  total_shifts: number;
  worked_shifts: number;
  coverage_pct: number;
};
