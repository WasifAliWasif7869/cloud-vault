import { tryFn } from "./global-functions.js";

export interface GeoLocation {
  ip: string | null;
  city: string | null;
  region: string | null;
  country: string | null;
  countryName: string | null;
  postal: string | null;
  latitude: number | null;
  longitude: number | null;
  timezone: string | null;
  org: string | null;
}

interface IpApiResponse {
  error?: boolean;
  reason?: string;
  ip?: string;
  city?: string;
  region?: string;
  country_code?: string;
  country_name?: string;
  postal?: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  org?: string;
}

const GEO_LOOKUP_TIMEOUT_MS = 5000;

/**
 * Resolves an IP address to basic geo info via ipapi.co. This performs an
 * external HTTP request, so it must only be called off the request hot path
 * (e.g. when creating a session) — never inside per-request middleware.
 * Returns null when the IP is missing, private/reserved, or the lookup fails.
 */
export const getGeoLocation = async (ip: string | null): Promise<GeoLocation | null> => {
  if (!ip) return null;

  const [err, data] = await tryFn(async () => {
    const res = await fetch(`https://ipapi.co/${ip}/json/`, {
      headers: { "User-Agent": "storage-app-backend" },
      signal: AbortSignal.timeout(GEO_LOOKUP_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    return (await res.json()) as IpApiResponse;
  });

  if (err) {
    console.error("Geo lookup failed:", err);
    return null;
  }
  // ipapi.co reports failures (invalid/reserved IP, rate limit) with an
  // `error: true` body and a 200 status, so the status code alone isn't enough.
  if (!data || data.error) {
    if (data?.error) console.error("Geo lookup rejected:", data.reason);
    return null;
  }

  return {
    ip: data.ip ?? ip,
    city: data.city ?? null,
    region: data.region ?? null,
    country: data.country_code ?? null,
    countryName: data.country_name ?? null,
    postal: data.postal ?? null,
    latitude: data.latitude ?? null,
    longitude: data.longitude ?? null,
    timezone: data.timezone ?? null,
    org: data.org ?? null,
  };
};
