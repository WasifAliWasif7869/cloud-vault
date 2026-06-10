import { z } from "zod/v4";

export const createFolderSchema = z.object({
  folderName: z
    .string()
    .trim()
    .min(1, "Folder name is required")
    .max(255, "Folder name must be at most 255 characters"),
});
export type CreateFolderFormValues = z.infer<typeof createFolderSchema>;
