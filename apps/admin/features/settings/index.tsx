"use client";

import ErrorFallback from "@/components/shared/error-fallback";
import PageContainer from "@/components/shared/page-container";
import PageHeader from "@/components/shared/page-header";
import SettingsMeta from "@/features/shared/components/settings-meta";
import { useAdminSettings } from "@/features/shared/hooks/use-admin-settings";
import NotificationDefaultsSection from "./components/notifications/notification-defaults-section";
import AnnouncementSection from "./components/sections/announcement-section";
import ChatSection from "./components/sections/chat-section";
import FeaturesSection from "./components/sections/features-section";
import MaintenanceSection from "./components/sections/maintenance-section";
import SearchSection from "./components/sections/search-section";
import SecuritySection from "./components/sections/security-section";
import SettingsSkeleton from "./components/settings-skeleton";

export default function Settings() {
  const { isPending, error, refetch } = useAdminSettings();

  return (
    <PageContainer>
      <PageHeader
        title="Settings"
        description="Each section saves on its own and reaches every user within seconds."
      >
        <SettingsMeta />
      </PageHeader>
      {isPending ? (
        <SettingsSkeleton />
      ) : error ? (
        <ErrorFallback error={error} onRetry={() => refetch()} />
      ) : (
        <>
          <div className="grid items-start gap-3 lg:grid-cols-2">
            <div className="flex flex-col gap-3">
              <FeaturesSection />
              <SecuritySection />
            </div>
            <div className="flex flex-col gap-3">
              <MaintenanceSection />
              <AnnouncementSection />
              <SearchSection />
            </div>
          </div>
          <ChatSection />
          <NotificationDefaultsSection />
        </>
      )}
    </PageContainer>
  );
}
