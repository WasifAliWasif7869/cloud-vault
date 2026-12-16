"use client";

import BillingPanel from "../billing/billing-panel";
import PlanGrid from "./plan-grid";
import ProrationNotice from "./proration-notice";
import UsageCard from "./usage-card";

export default function PlanSectionBody() {
  return (
    <>
      <BillingPanel />
      <UsageCard />
      <ProrationNotice />
      <PlanGrid />
    </>
  );
}
