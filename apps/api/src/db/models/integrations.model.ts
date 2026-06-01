import type { InferRawDocType } from "mongoose"
import mongoose from "mongoose"
import { getIntegrationIds } from "../../config/integrations.js"

const GOOGLE_DRIVE_SCHEMA = {
  credentials: {
    accessToken: { type: String, required: false, default: "" },
    refreshToken: { type: String, required: false, default: "" },
    token_expires_in: { type: String, required: false, default: "" }
  }
}

const integrationIds = getIntegrationIds()
const IntegrationsConfig = {
  integrationId: {
    type: String,
    enum: integrationIds,
    required: true
  },
  userId: { type: mongoose.Types.ObjectId, required: true }
} as const

export type IntegrationModelType = InferRawDocType<typeof IntegrationsConfig>

const IntegrationModel =
  (mongoose.models["Integration"] as mongoose.Model<IntegrationModelType>) ||
  mongoose.model<IntegrationModelType>(
    "Integration",
    new mongoose.Schema(IntegrationsConfig, {
      discriminatorKey: "integrationId"
    })
  )

export const GoogleDriveModel =
  IntegrationModel.discriminators?.GoogleDrive ||
  IntegrationModel.discriminator(
    "GoogleDrive",
    new mongoose.Schema(GOOGLE_DRIVE_SCHEMA)
  )

export default IntegrationModel
