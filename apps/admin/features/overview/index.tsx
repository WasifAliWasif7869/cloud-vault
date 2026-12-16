"use client";

import PageContainer from "@/components/shared/page-container";
import PageHeader from "@/components/shared/page-header";
import OverviewTiles from "./components/overview-tiles";
import PlanBreakdown from "./components/plan-breakdown";
import SignupsChart from "./components/signups-chart";

export default function Overview() {
  return (
    <PageContainer>
      <PageHeader
        title="Overview"
        description="How CloudVault is doing right now. Refreshes every minute."
      />
      <OverviewTiles />
      <div className="grid items-start gap-3 lg:grid-cols-3">
        <SignupsChart />
        <PlanBreakdown />
      </div>
    </PageContainer>
  );
}
