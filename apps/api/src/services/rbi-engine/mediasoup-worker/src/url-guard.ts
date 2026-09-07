import { lookup } from "node:dns/promises";

const LOOPBACK_NAMES = new Set(["localhost", "ip6-localhost", "ip6-loopback"]);

const isPrivateAddress = (address: string) => {
  const value = address.replace(/^::ffff:/i, "");

  if (value.includes(":")) {
    const v6 = value.toLowerCase();
    return v6 === "::1" || v6 === "::" || /^f[cd]/.test(v6) || v6.startsWith("fe80");
  }

  const [a, b] = value.split(".").map(Number);
  if (a === undefined || b === undefined) return true;
  if (a === 0 || a === 127 || a === 10) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  return a >= 224;
};

/**
 * The isolated browser will fetch anything it is pointed at — `file:///etc/passwd`,
 * cloud metadata, or a compose service name like `http://mongo:27017` — and render
 * it into a stream the client can see. Only ordinary web URLs on public addresses
 * get through.
 *
 * The hostname is resolved once, which raises the bar without defeating DNS
 * rebinding; network isolation of the container is the durable control.
 */
export const safeUrl = async (value: unknown): Promise<string | null> => {
  if (typeof value !== "string") return null;

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") return null;

  const hostname = url.hostname
    .replace(/^\[|\]$/g, "")
    .replace(/\.$/, "")
    .toLowerCase();
  if (LOOPBACK_NAMES.has(hostname)) return null;

  try {
    // Resolve every address, not just the first: a name with both a public and
    // a private record must be rejected on the private one. This still resolves
    // once and does not close the DNS-rebinding window — container network
    // isolation is the durable control.
    const addresses = await lookup(hostname, { all: true });
    if (addresses.length === 0) return null;
    if (addresses.some(({ address }) => isPrivateAddress(address))) return null;
  } catch {
    return null;
  }

  return url.toString();
};
