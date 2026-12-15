import z from "zod";

export const renameConnectorSchema = z.object({
  name: z.string("Invalid Name").min(1, { error: "Name is required" }).max(120, { error: "Name is too long" }),
});
export type RenameConnectorParams = z.infer<typeof renameConnectorSchema>;
