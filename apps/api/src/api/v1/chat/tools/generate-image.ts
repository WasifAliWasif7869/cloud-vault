import { createHash } from "node:crypto";
import { Readable } from "node:stream";
import z from "zod";
import { CHAT_IMAGE_PROMPT_MAX_LENGTH, CHAT_IMAGE_SIZES } from "../../../../config/constants.js";
import { config } from "../../../../config/index.js";
import { AppError } from "../../../../lib/app-error.js";
import { generateUUID } from "../../../../lib/global-functions.js";
import { generateImage } from "../../../../lib/image-generation.js";
import { consumeDailyQuota, isFeatureEnabled, releaseDailyQuota } from "../../../../lib/limits/index.js";
import { uploadFileWithStream } from "../../../../lib/storage.js";
import { defineChatTool } from "../chat-tools.shared.js";

export const chatImageKey = (userId: string, chatId: string, imageId?: string, extension?: string) =>
  `chat-images/${userId}/${chatId}${imageId ? `/${imageId}.${extension}` : ""}`;

export const generateImageTool = defineChatTool({
  name: "generate_image",
  description:
    "Create a new image from a text description. Only use it when the user asks you to create, draw, design or generate a picture. The image is shown to the user, who can save it to CloudVault.",
  status: "Generating image…",
  enabled: Boolean(config.ai.images),
  schema: z.object({
    prompt: z
      .string()
      .trim()
      .min(1)
      .max(CHAT_IMAGE_PROMPT_MAX_LENGTH)
      .describe("A detailed English description: subject, setting, style, lighting and composition"),
    orientation: z.enum(["square", "landscape", "portrait"]).default("square"),
  }),
  run: async ({ prompt, orientation }, { user, chatId, signal }) => {
    if (!isFeatureEnabled("imageGeneration")) {
      return { content: "Image generation is turned off right now. Tell the user it isn't available at the moment." };
    }
    try {
      await consumeDailyQuota(user, "imageGenerationsPerDay");
    } catch (error) {
      if (error instanceof AppError)
        return { content: `The image wasn't created: ${error.message} Tell the user this.` };
      throw error;
    }
    const { width, height } = CHAT_IMAGE_SIZES[orientation];
    const image = await generateImage({ prompt, width, height }, signal).catch(async (error: unknown) => {
      await releaseDailyQuota(user._id, "imageGenerationsPerDay");
      throw error;
    });
    const imageId = generateUUID();
    const key = chatImageKey(user._id, chatId, imageId, image.extension);
    await uploadFileWithStream(key, Readable.from(image.data), image.mimeType);
    return {
      content:
        "The image was generated and is shown to the user with a button to save it to CloudVault. Reply with one short sentence; don't describe it at length, add links or say where it appears.",
      block: {
        type: "image",
        imageId,
        prompt,
        key,
        mimeType: image.mimeType,
        size: image.data.length,
        width,
        height,
        hash: createHash("sha256").update(image.data).digest("hex"),
        documentId: null,
      },
    };
  },
});
