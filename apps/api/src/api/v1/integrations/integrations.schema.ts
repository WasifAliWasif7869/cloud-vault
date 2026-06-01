import z from "zod"
import {
  getAuthIntegrationIds,
  getIntegrationIds
} from "../../../config/integrations.js"

export const DeleteIntegrationSchema = z.object({
  integrationId: z.enum(getIntegrationIds())
})
export const GenerateAuthUrlSchema = z.object({
  integrationId: z.enum(getAuthIntegrationIds())
})
