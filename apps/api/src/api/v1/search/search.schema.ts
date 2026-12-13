import z from "zod";

export const searchDocumentsSchema = z.object({
  q: z
    .string({ error: "q is required" })
    .trim()
    .min(1, { error: "q cannot be empty" })
    .max(500, { error: "q must be at most 500 characters" }),
});
export type SearchDocumentsParams = z.infer<typeof searchDocumentsSchema>;
