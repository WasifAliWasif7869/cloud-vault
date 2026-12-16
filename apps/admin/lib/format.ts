export { formatAmount, formatBytes } from "@cloudvault/settings";

const numberFormatter = new Intl.NumberFormat("en-US");

export function formatNumber(value: number) {
  return numberFormatter.format(value);
}

export function formatQuota(value: number | null | undefined) {
  if (value === undefined) return "";
  return value === null ? "Unlimited" : formatNumber(value);
}
