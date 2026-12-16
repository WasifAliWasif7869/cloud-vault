"use client";

import PageContainer from "@/components/shared/page-container";
import PageHeader from "@/components/shared/page-header";
import BroadcastForm from "./components/broadcast-form";
import BroadcastHistory from "./components/broadcast-history";

export default function Broadcasts() {
  return (
    <PageContainer>
      <PageHeader
        title="Broadcasts"
        description="Send an in-app notification, and an email where people allow it. Suspended accounts are skipped."
      />
      <BroadcastForm />
      <BroadcastHistory />
    </PageContainer>
  );
}
