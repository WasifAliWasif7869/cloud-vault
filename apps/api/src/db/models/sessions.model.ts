import mongoose, { type InferRawDocType } from "mongoose"

const sessionsConfigObject = {
  userId: { type: String, required: true },
  sessionId: { type: String, required: true, unique: true },
  deviceDetails: { type: Object, required: true, default: {} }
}

const sessionsSchema = new mongoose.Schema(sessionsConfigObject, {
  timestamps: true
})

export type SessionsModelType = InferRawDocType<typeof sessionsSchema>

export default (mongoose.models[
  "Sessions"
] as mongoose.Model<SessionsModelType>) ??
  mongoose.model<SessionsModelType>("Sessions", sessionsSchema)
