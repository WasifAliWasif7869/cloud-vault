import { formatBytes, type PublicSettings } from "@cloudvault/settings";
import { getPlan } from "@/lib/plans";

export const getHeroStats = (settings: PublicSettings) => {
  const free = getPlan(settings, "free") ?? settings.plans[0];

  return [
    {
      value: formatBytes(free.limits.storageBytes),
      label: "Free on sign-up, forever",
    },
    settings.features.googleDrive
      ? { value: "2 sources", label: "Your vault and your Drive, one list" }
      : {
          value: formatBytes(free.limits.maxFileBytes),
          label: "Per file on the Free plan",
        },
    { value: "Resumable", label: "Uploads pick up where they stopped" },
    { value: "Instant", label: "Previews for image, video and audio" },
  ];
};
