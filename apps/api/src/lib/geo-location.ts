import { logger } from "../lib/logger.js";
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
    logger.warn({ err }, "Geo lookup failed");
    return null;
  }
  if (!data || data.error) {
    if (data?.error) logger.warn({ reason: data.reason }, "Geo lookup rejected");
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
