// Number / currency / label formatters shared across components.

export const PALETTE = {
  GOLD: "#c8963e",
  GOLDL: "#e8b96a",
  BLUE: "#4f8ef7",
  GREEN: "#3dba8c",
  RED: "#e05c6a",
  AMBER: "#f0a843",
  PURPLE: "#7b5ea7",
  EXTRA: ["#56b8d4", "#e87d55", "#7ec87e", "#c87ea8"],
} as const;

export const PALETTE_LIST = [
  PALETTE.GOLD, PALETTE.BLUE, PALETTE.GREEN,
  PALETTE.AMBER, PALETTE.PURPLE, PALETTE.RED,
  ...PALETTE.EXTRA,
];

export const MONTH_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export const DOW_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function fmtEuro(n: number | null | undefined): string {
  if (n == null || isNaN(n)) return "—";
  if (Math.abs(n) >= 1_000_000) return "€" + (n / 1_000_000).toFixed(1) + "M";
  if (Math.abs(n) >= 1_000) return "€" + (n / 1_000).toFixed(0) + "K";
  return "€" + n.toFixed(2);
}

export function fmtCount(n: number | null | undefined): string {
  if (n == null || isNaN(n)) return "—";
  if (Math.abs(n) >= 1_000_000) return (n / 1_000_000).toFixed(2) + "M";
  if (Math.abs(n) >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return n.toString();
}

export function fmtPct(n: number | null | undefined, digits = 1): string {
  if (n == null || isNaN(n)) return "—";
  return n.toFixed(digits) + "%";
}
