import { formatAmount } from "@cloudvault/settings";
import { TZDate } from "@date-fns/tz";
import { format } from "date-fns";
import type { UserCardType } from "../../db/models/user.model.js";
import type { DeviceDetails } from "../../middleware/device.middleware.js";
import type { GeoLocation } from "../geo-location.js";

const SIGNED_IN_AT_FORMAT = "MMM d, yyyy 'at' h:mm a";
const BILLING_DATE_FORMAT = "MMM d, yyyy";
const GIGABYTE = 1024 * 1024 * 1024;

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

export const maskEmail = (email: string) => {
  const atIndex = email.lastIndexOf("@");
  if (atIndex < 1) return email;
  const local = email.slice(0, atIndex);
  const domain = email.slice(atIndex + 1);
  const visible = local.length > 3 ? 2 : 1;
  return `${local.slice(0, visible)}${"•".repeat(Math.max(local.length - visible, 3))}@${domain}`;
};

export const formatStorage = (bytes: number) => `${(bytes / GIGABYTE).toLocaleString("en-US")} GB`;

export const formatPrice = (amountInMinorUnits: number) => formatAmount(amountInMinorUnits / 100);

export const formatBillingDate = (periodEndInSeconds: number | null) =>
  periodEndInSeconds ? format(new Date(periodEndInSeconds * 1000), BILLING_DATE_FORMAT) : "Not scheduled";

export const formatCard = (card: UserCardType | null) => {
  if (!card?.last4) return "No card on file";
  const brand = card.brand ? card.brand.charAt(0).toUpperCase() + card.brand.slice(1) : "Card";
  return `${brand} ending ${card.last4}`;
};
