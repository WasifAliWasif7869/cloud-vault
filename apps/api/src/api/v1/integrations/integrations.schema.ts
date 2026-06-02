import z from "zod";
import { getAuthIntegrationIds, getIntegrationIds } from "../../../config/integrations.js";

export const DeleteIntegrationSchema = z.object({
  integrationId: z.enum(getIntegrationIds()),
});
export type DeleteIntegrationValues = z.infer<typeof DeleteIntegrationSchema>;
export const GenerateAuthUrlSchema = z.object({
  integrationId: z.enum(getAuthIntegrationIds()),
});
