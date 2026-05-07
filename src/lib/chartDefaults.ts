// One-time Chart.js global defaults that match the dark/gold dashboard theme.
// Imported once from any client component; subsequent imports are no-ops.

import {
  ArcElement, BarElement, CategoryScale, Chart as ChartJS,
  Filler, Legend, LinearScale, LineElement, PointElement,
  Title, Tooltip,
} from "chart.js";

let initialized = false;

export function initChartDefaults() {
  if (initialized) return;
  ChartJS.register(
    ArcElement, BarElement, CategoryScale, Filler, Legend,
    LinearScale, LineElement, PointElement, Title, Tooltip
  );
  ChartJS.defaults.color = "#8b95a8";
  ChartJS.defaults.borderColor = "#253047";
  ChartJS.defaults.font.family = "'DM Sans', sans-serif";
  ChartJS.defaults.font.size = 10;
  ChartJS.defaults.plugins.legend.labels.boxWidth = 8;
  ChartJS.defaults.plugins.legend.labels.padding = 10;
  ChartJS.defaults.plugins.tooltip.backgroundColor = "#1c2333";
  ChartJS.defaults.plugins.tooltip.borderColor = "#253047";
  ChartJS.defaults.plugins.tooltip.borderWidth = 1;
  ChartJS.defaults.plugins.tooltip.titleColor = "#eef0f5";
  ChartJS.defaults.plugins.tooltip.bodyColor = "#8b95a8";
  ChartJS.defaults.plugins.tooltip.padding = 8;
  ChartJS.defaults.plugins.tooltip.cornerRadius = 6;
  initialized = true;
}
