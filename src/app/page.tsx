"use client";

import { FilterProvider } from "@/lib/filters";
import TopBar from "@/components/TopBar";
import KpiStrip from "@/components/KpiStrip";
import RevenueGauge from "@/components/RevenueGauge";
import CategoryBars from "@/components/CategoryBars";
import PaymentDonut from "@/components/PaymentDonut";
import ChannelBars from "@/components/ChannelBars";
import KeyStats from "@/components/KeyStats";
import LoyaltyFunnel from "@/components/LoyaltyFunnel";
import ShiftCoverage from "@/components/ShiftCoverage";
import InventoryAlerts from "@/components/InventoryAlerts";
import ActivityFeed from "@/components/ActivityFeed";
import RevenueChart from "@/components/RevenueChart";
import DowChart from "@/components/DowChart";
import WeeklyChart from "@/components/WeeklyChart";
import Top10Products from "@/components/Top10Products";
import SeasonalHeatmap from "@/components/SeasonalHeatmap";
import LoyaltyTierChart from "@/components/LoyaltyTierChart";
import BranchMap from "@/components/BranchMap";
import EmployeesChart from "@/components/EmployeesChart";
import SupplierChart from "@/components/SupplierChart";

export default function Page() {
  return (
    <FilterProvider>
      <TopBar />

      <div className="dashboard">
        {/* Row 1: KPI strip spans cols 2-4 */}
        <KpiStrip />

        {/* Left panel (col 1, all rows) */}
        <div className="left-panel">
          <RevenueGauge />
          <CategoryBars />
          <PaymentDonut />
          <ChannelBars />
        </div>

        {/* Right panel (col 5, all rows) */}
        <div className="right-panel">
          <KeyStats />
          <LoyaltyFunnel />
          <ShiftCoverage />
          <InventoryAlerts />
          <ActivityFeed />
        </div>

        {/* Main grid (cols 2-4) */}
        <RevenueChart />
        <DowChart />
        <WeeklyChart />
        <Top10Products />
        <SeasonalHeatmap />
        <LoyaltyTierChart />
        <BranchMap />
        <EmployeesChart />
        <SupplierChart />
      </div>
    </FilterProvider>
  );
}
