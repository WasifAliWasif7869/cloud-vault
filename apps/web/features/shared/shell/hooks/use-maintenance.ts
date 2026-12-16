import { useGetProfile } from "@/hooks/use-get-profile";
import { usePublicSettings } from "@/hooks/use-public-settings";
import { isMaintenanceError } from "@/lib/errors";

export const useMaintenance = () => {
  const { data: settings } = usePublicSettings();
  const { data: profile, isFetched, error } = useGetProfile();
  const maintenance = settings?.settings.maintenance;
  const enabled = Boolean(maintenance?.enabled);
  const isAdmin = profile?.user.role === "admin" && !isMaintenanceError(error);

  return {
    message: maintenance?.message ?? "",
    isLockedOut: enabled && isFetched && !isAdmin,
    isAdminBypass: enabled && isAdmin,
  };
};
