import { z } from "zod/v4";
import { normalizeUrl } from "../lib/browser";

export const bookmarkSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(120, "Name must be at most 120 characters"),
  url: z
    .string()
    .trim()
    .min(1, "Address is required")
    .refine((value) => normalizeUrl(value) !== null, "Enter a valid address"),
});

export type BookmarkFormValues = z.infer<typeof bookmarkSchema>;
