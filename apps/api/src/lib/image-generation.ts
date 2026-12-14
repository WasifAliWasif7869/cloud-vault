import { config } from "../config/index.js";
import { AppError } from "./app-error.js";

type ImageResponse = { success?: boolean; result?: { image?: string }; errors?: { message?: string }[] };

export const generateImage = async (
  { prompt, width, height }: { prompt: string; width: number; height: number },
  signal: AbortSignal,
) => {
  const images = config.ai.images;
  if (!images) throw AppError.internal("Image generation isn't configured");

  const form = new FormData();
  form.append("prompt", prompt);
  form.append("width", String(width));
  form.append("height", String(height));
  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${images.accountId}/ai/run/${images.model}`,
    { method: "POST", headers: { authorization: `Bearer ${images.apiToken}` }, body: form, signal },
  );
  const body = (await response.json().catch(() => null)) as ImageResponse | null;
  const image = body?.result?.image;
  if (!response.ok || !image) {
    const reason = body?.errors?.map((error) => error.message).join("; ") || `status ${response.status}`;
    throw new Error(`Image generation failed: ${reason}`);
  }
  return { data: Buffer.from(image, "base64"), mimeType: "image/jpeg", extension: "jpg" };
};
