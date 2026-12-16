"use client";

import { Card } from "@cloudvault/ui/components/card";
import PageContainer from "@/components/shared/page-container";
import PageHeader from "@/components/shared/page-header";
import AuditLogPanel from "./components/audit-log-panel";
import AuditTargetFilter from "./components/audit-target-filter";

export default function AuditLog() {
  return (
    <PageContainer>
      <PageHeader
        title="Audit log"
        description="Every change made from the admin portal. Expand a row for details."
      >
        <AuditTargetFilter />
      </PageHeader>
      <Card className="gap-0 py-0">
        <AuditLogPanel />
      </Card>
    </PageContainer>
  );
}
