import { TZDate } from "@date-fns/tz";
import { format } from "date-fns";
import type { DeviceDetails } from "../../middleware/device.middleware.js";
import type { GeoLocation } from "../geo-location.js";

const SIGNED_IN_AT_FORMAT = "MMM d, yyyy 'at' h:mm a";

export const formatDevice = ({ browser, os, device }: DeviceDetails) => {
  const browserLabel = browser.name && [browser.name, browser.major].filter(Boolean).join(" ");
  const osLabel = os.name && [os.name, os.version].filter(Boolean).join(" ");
  const deviceLabel = [device.vendor, device.model].filter(Boolean).join(" ") || device.type;
  return [browserLabel, osLabel, deviceLabel].filter(Boolean).join(" · ") || "Unknown device";
};

export const formatLocation = (geo: GeoLocation | null) =>
  [geo?.city, geo?.region, geo?.countryName].filter(Boolean).join(", ") || "Unknown location";

export const formatSignedInAt = (signedInAt: number, timezone: string | null) => {
  const formatInZone = (zone: string) => `${format(new TZDate(signedInAt, zone), SIGNED_IN_AT_FORMAT)} (${zone})`;
  try {
    return formatInZone(timezone ?? "UTC");
  } catch {
    return formatInZone("UTC");
  }
};
