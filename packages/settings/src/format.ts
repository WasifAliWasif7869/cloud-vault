const UNITS = ["B", "KB", "MB", "GB", "TB"];

export const formatBytes = (bytes: number) => {
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${Number.isInteger(value) ? value : value.toFixed(1)} ${UNITS[unit]}`;
};

export const PLAN_CURRENCY = "PKR";
export const MIN_PAID_PRICE = 150;

const currencyFormatter = new Intl.NumberFormat("en-PK", {
  style: "currency",
  currency: PLAN_CURRENCY,
  maximumFractionDigits: 0,
});

export const formatAmount = (amount: number) => currencyFormatter.format(amount);

export const toMinorUnits = (amount: number) => Math.round(amount * 100);

export const formatPrice = (amount: number, billingPeriod: "forever" | "month") =>
  amount === 0 ? "Free" : `${formatAmount(amount)}/${billingPeriod === "month" ? "mo" : "forever"}`;
