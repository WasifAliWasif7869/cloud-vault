import { Laptop, Monitor, Smartphone, Tablet, Tv, Watch } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { SessionDeviceDetails, UserSession } from "./types";

export const DEVICE_ICONS: Record<string, LucideIcon> = {
  mobile: Smartphone,
  tablet: Tablet,
  smarttv: Tv,
  console: Monitor,
  wearable: Watch,
  embedded: Monitor,
};

export const DEFAULT_DEVICE_ICON = Laptop;

export function getDeviceName(deviceDetails: SessionDeviceDetails) {
  const model = [deviceDetails.device?.vendor, deviceDetails.device?.model]
    .filter(Boolean)
    .join(" ");

  return model || deviceDetails.os?.name || "Unknown device";
}

export function getBrowserLabel(deviceDetails: SessionDeviceDetails) {
  const browser = [
    deviceDetails.browser?.name,
    deviceDetails.browser?.major || deviceDetails.browser?.version,
  ]
    .filter(Boolean)
    .join(" ");
  const os = [deviceDetails.os?.name, deviceDetails.os?.version]
    .filter(Boolean)
    .join(" ");

  return (
    [browser, os].filter(Boolean).join(" • ") ||
    deviceDetails.ua ||
    "Unknown browser"
  );
}

export function getLocationLabel(session: UserSession) {
  const location = [
    session.geo?.city,
    session.geo?.region,
    session.geo?.country,
  ]
    .filter(Boolean)
    .join(", ");

  return location || "Unknown location";
}
