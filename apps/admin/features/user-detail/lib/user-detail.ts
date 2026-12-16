import type { BadgeVariant } from "./badge-variant";
import type { UserDetail } from "./types";

export const SUBSCRIPTION_STATUS: Record<
  string,
  { label: string; variant: BadgeVariant }
> = {
  active: { label: "Active", variant: "success" },
  trialing: { label: "Trial", variant: "info" },
  past_due: { label: "Past due", variant: "warning" },
  unpaid: { label: "Unpaid", variant: "destructive" },
  canceled: { label: "Cancelled", variant: "neutral" },
  incomplete: { label: "Incomplete", variant: "warning" },
  incomplete_expired: { label: "Expired", variant: "neutral" },
  paused: { label: "Paused", variant: "neutral" },
};

export const CONNECTOR_STATUS: Record<
  string,
  { label: string; variant: BadgeVariant }
> = {
  syncing: { label: "Syncing", variant: "info" },
  active: { label: "Connected", variant: "success" },
  warning: { label: "Needs attention", variant: "warning" },
  error: { label: "Error", variant: "destructive" },
};

export const humanizeAction = (action: string) => {
  const [, verb = action] = action.split(".");
  const text = verb.replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const usagePercent = (used: number, limit: number | null) => {
  if (limit === null) return 0;
  if (limit === 0) return used > 0 ? 100 : 0;
  return Math.min(100, Math.round((used / limit) * 100));
};

export const usageVariant = (percent: number) =>
  percent >= 100 ? "destructive" : percent >= 80 ? "warning" : "primary";

export function hasCardDetails(card: UserDetail["subscription"]["card"]) {
  return Boolean(card?.last4 && card.expMonth && card.expYear);
}
