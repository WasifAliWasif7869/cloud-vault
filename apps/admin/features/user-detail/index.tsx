"use client";

import PageContainer from "@/components/shared/page-container";
import ErrorFallback from "@/components/shared/error-fallback";
import { useUserDetail } from "./hooks/use-user-detail";
import BackToUsers from "./components/back-to-users";
import UserDetailSkeleton from "./components/user-detail-skeleton";
import ProfileHeader from "./components/overview/profile-header";
import SubscriptionCard from "./components/overview/subscription-card";
import StorageCard from "./components/overview/storage-card";
import CountsCard from "./components/overview/counts-card";
import UsageCard from "./components/overview/usage-card";
import RoleCard from "./components/overview/role-card";
import LimitOverridesCard from "./components/overrides/limit-overrides-card";
import ConnectorsCard from "./components/lists/connectors-card";
import SessionsCard from "./components/lists/sessions-card";
import ActivityCard from "./components/lists/activity-card";
import UserAuditCard from "./components/lists/user-audit-card";
import DangerZoneCard from "./components/danger/danger-zone-card";

export default function UserDetail() {
  const { isPending, error, refetch } = useUserDetail();

  return (
    <PageContainer>
      <BackToUsers />
      {isPending ? (
        <UserDetailSkeleton />
      ) : error ? (
        <ErrorFallback error={error} onRetry={() => refetch()} />
      ) : (
        <>
          <ProfileHeader />
          <div className="grid items-start gap-3 lg:grid-cols-3">
            <SubscriptionCard />
            <StorageCard />
            <CountsCard />
          </div>
          <div className="grid items-start gap-3 lg:grid-cols-3">
            <UsageCard />
            <RoleCard />
            <ConnectorsCard />
          </div>
          <LimitOverridesCard />
          <div className="grid items-start gap-3 lg:grid-cols-2">
            <SessionsCard />
            <ActivityCard />
          </div>
          <UserAuditCard />
          <DangerZoneCard />
        </>
      )}
    </PageContainer>
  );
}
