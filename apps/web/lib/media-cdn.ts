const MEDIA_CDN_URL = process.env.NEXT_PUBLIC_MEDIA_CDN_URL ?? "";

export const isMediaCdnUrl = (url: string | null | undefined) =>
  !!MEDIA_CDN_URL && !!url && url.startsWith(MEDIA_CDN_URL);

export const mediaCredentials = (
  url: string | null | undefined,
): RequestCredentials => (isMediaCdnUrl(url) ? "include" : "same-origin");
