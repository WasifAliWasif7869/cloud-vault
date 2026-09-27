export function formatBytes(bytes: number, decimals = 1) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(
    sizes.length - 1,
    Math.floor(Math.log(bytes) / Math.log(k)),
  );
  return `${(bytes / Math.pow(k, i)).toFixed(decimals)} ${sizes[i]}`;
}

const priceFormatters = new Map<string, Intl.NumberFormat>();

export function formatPrice(
  amount: number,
  { currency = "PKR", decimals = 0 } = {},
) {
  const key = `${currency.toUpperCase()}:${decimals}`;
  let formatter = priceFormatters.get(key);

  if (!formatter) {
    formatter = new Intl.NumberFormat("en-PK", {
      style: "currency",
      currency: currency.toUpperCase(),
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    priceFormatters.set(key, formatter);
  }

  return formatter.format(amount);
}

export function formatMinorAmount(amount: number, currency = "PKR") {
  return formatPrice(amount / 100, { currency, decimals: 2 });
}

export function formatFolderSummary(itemCount: number, bytes: number) {
  const items = `${itemCount} ${itemCount === 1 ? "item" : "items"}`;
  return bytes > 0 ? `${items} · ${formatBytes(bytes)}` : items;
}
