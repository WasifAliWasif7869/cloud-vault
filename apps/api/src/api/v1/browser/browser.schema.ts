import z from "zod";

const sessionId = z.string({ error: "sessionId is required" }).uuid("sessionId must be a session identifier");

export const sessionParamsSchema = z.object({ sessionId });

export const startSessionSchema = z.object({
  mode: z.enum(["persistent", "anonymous"], { error: "mode must be persistent or anonymous" }).default("persistent"),
});

export const connectTransportSchema = z.object({
  sessionId,
  dtlsParameters: z.record(z.string(), z.unknown(), { error: "dtlsParameters is required" }),
});

export const consumeSchema = z.object({
  sessionId,
  rtpCapabilities: z.record(z.string(), z.unknown(), { error: "rtpCapabilities is required" }),
});

export const resumeConsumerSchema = z.object({
  sessionId,
  consumerId: z.string({ error: "consumerId is required" }).min(1),
});

export const createBookmarkSchema = z.object({
  title: z
    .string({ error: "title is required" })
    .trim()
    .min(1, { error: "title cannot be empty" })
    .max(120, { error: "title must be at most 120 characters" }),
  url: z
    .string({ error: "url is required" })
    .trim()
    .max(2048, { error: "url must be at most 2048 characters" })
    .refine((value) => {
      try {
        const { protocol } = new URL(value);
        return protocol === "http:" || protocol === "https:";
      } catch {
        return false;
      }
    }, "url must be a http or https address"),
});

const homePath = z.string().trim().max(1024, { error: "path must be at most 1024 characters" });

export const listHomeSchema = z.object({
  sessionId,
  path: homePath.optional().default(""),
});

export const importHomeFilesSchema = z.object({
  sessionId,
  documentIds: z
    .array(z.string().min(1).max(128), { error: "documentIds is required" })
    .min(1, { error: "Select at least one file" })
    .max(10, { error: "Select at most 10 files at once" }),
});

export const saveHomeFileSchema = z.object({
  sessionId,
  path: homePath.min(1, { error: "path is required" }),
});

export const cancelTransferSchema = z.object({
  transferId: z.string({ error: "transferId is required" }).uuid("transferId must be a transfer identifier"),
});

export const bookmarkParamsSchema = z.object({
  bookmarkId: z
    .string({ error: "bookmarkId is required" })
    .regex(/^[a-f\d]{24}$/i, { error: "bookmarkId must be a bookmark identifier" }),
});

export type SessionParams = z.infer<typeof sessionParamsSchema>;
export type CreateBookmarkParams = z.infer<typeof createBookmarkSchema>;
export type BookmarkParams = z.infer<typeof bookmarkParamsSchema>;
export type ConnectTransportParams = z.infer<typeof connectTransportSchema>;
export type ConsumeParams = z.infer<typeof consumeSchema>;
export type ResumeConsumerParams = z.infer<typeof resumeConsumerSchema>;
export type ListHomeParams = z.infer<typeof listHomeSchema>;
export type ImportHomeFilesParams = z.infer<typeof importHomeFilesSchema>;
export type SaveHomeFileParams = z.infer<typeof saveHomeFileSchema>;
export type CancelTransferParams = z.infer<typeof cancelTransferSchema>;
export type StartSessionParams = z.infer<typeof startSessionSchema>;
