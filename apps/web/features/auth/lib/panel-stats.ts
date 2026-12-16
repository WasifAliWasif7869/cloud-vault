import {
  formatBytes,
  formatPrice,
  type PublicSettings,
} from "@cloudvault/settings";
import { getPlan } from "@/lib/plans";

export const getPanelStats = (settings: PublicSettings) => {
  const free = getPlan(settings, "free") ?? settings.plans[0];
  const paid = settings.plans.find((plan) => plan.enabled && plan.price > 0);

  return [
    {
      value: formatBytes(free.limits.storageBytes),
      label: "Free to start",
    },
    ...(paid
      ? [
          {
            value: formatBytes(paid.limits.storageBytes),
            label: `${paid.name} at ${formatPrice(paid.price, paid.billingPeriod)}`,
          },
        ]
      : []),
    settings.features.googleDrive
      ? { value: "2 sources", label: "Drive + uploads" }
      : {
          value: formatBytes(free.limits.maxFileBytes),
          label: "Per file, free",
        },
  ];
};
