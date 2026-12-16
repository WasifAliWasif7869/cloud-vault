"use client";

import EmptyState from "@/components/shared/empty-state";
import { useGetProfile } from "@/hooks/use-get-profile";
import { usePublicSettings } from "@/hooks/use-public-settings";
import { Globe } from "lucide-react";
import { getBrowserPlanNames } from "../lib/browser";
import UpgradePlanButton from "./upgrade-plan-button";

export default function BrowserUpsell() {
  const { data: profile } = useGetProfile();
  const { data: settings } = usePublicSettings();
  const planName = profile?.user.subscription.name ?? "current";
  const includedIn = getBrowserPlanNames(settings?.settings);

  return (
    <div className="flex h-full flex-col items-center justify-center px-6">
      <EmptyState
        icon={<Globe />}
        tone="info"
        title={`The cloud browser isn't included in your ${planName} plan`}
        description={
          includedIn
            ? `Upgrade to ${includedIn} to browse the web in an isolated cloud browser and save downloads straight to your vault.`
            : "Upgrade your plan to browse the web in an isolated cloud browser and save downloads straight to your vault."
        }
      >
        <UpgradePlanButton />
      </EmptyState>
    </div>
  );
}
