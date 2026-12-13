import { z } from "zod/v4";

export const smartSearchSchema = z.object({
  query: z
    .string()
    .trim()
    .min(1, "Describe what you're looking for")
    .max(500, "Keep it under 500 characters"),
});

export type SmartSearchFormValues = z.infer<typeof smartSearchSchema>;
