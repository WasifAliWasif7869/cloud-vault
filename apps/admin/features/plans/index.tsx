"use client";

import { TabsContent, TabsList } from "@cloudvault/ui/components/tabs";
import ErrorFallback from "@/components/shared/error-fallback";
import PageContainer from "@/components/shared/page-container";
import SegmentedTabsTrigger from "@/components/shared/segmented-tabs-trigger";
import PageHeader from "@/components/shared/page-header";
import { QueryTabs } from "@/components/shared/query-tabs";
import SettingsMeta from "@/features/shared/components/settings-meta";
import { useAdminSettings } from "@/features/shared/hooks/use-admin-settings";
import PlanEditor from "./components/editor/plan-editor";
import PlansSkeleton from "./components/plans-skeleton";
import StripePriceNotice from "./components/stripe-price-notice";
import { PLAN_TABS } from "./lib/plans";

export default function Plans() {
  const { isPending, error, refetch } = useAdminSettings();

  return (
    <PageContainer>
      <PageHeader
        title="Plans"
        description="Names, prices and limits for each plan. Changes reach every user right away."
      >
        <SettingsMeta />
      </PageHeader>
      <StripePriceNotice />
      {isPending ? (
        <PlansSkeleton />
      ) : error ? (
        <ErrorFallback error={error} onRetry={() => refetch()} />
      ) : (
        <QueryTabs queryKey="plan" defaultValue="free" className="gap-4">
          <TabsList>
            {PLAN_TABS.map((tab) => (
              <SegmentedTabsTrigger
                key={tab.id}
                value={tab.id}
              >
                {tab.label}
              </SegmentedTabsTrigger>
            ))}
          </TabsList>
          {PLAN_TABS.map((tab) => (
            <TabsContent key={tab.id} value={tab.id}>
              <PlanEditor planId={tab.id} />
            </TabsContent>
          ))}
        </QueryTabs>
      )}
    </PageContainer>
  );
}
