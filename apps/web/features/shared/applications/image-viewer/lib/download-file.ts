import { isMediaCdnUrl } from "@/lib/media-cdn";

export const downloadFile = async (url: string, name: string) => {
  const response = await fetch(url, {
    credentials: isMediaCdnUrl(url) ? "include" : "same-origin",
  });
  if (!response.ok) throw new Error(`Download failed (${response.status})`);
  const objectUrl = URL.createObjectURL(await response.blob());
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(objectUrl);
};
