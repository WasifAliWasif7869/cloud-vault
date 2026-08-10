"use client";

import BillingPanel from "../billing/billing-panel";
import PlanGrid from "./plan-grid";
import ProrationNotice from "./proration-notice";

export default function PlanSectionBody() {
  return (
    <>
      <BillingPanel />
      <ProrationNotice />
      <PlanGrid />
    </>
  );
}
