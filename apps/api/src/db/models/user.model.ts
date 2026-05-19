import mongoose, { type InferRawDocType } from "mongoose"
import bcrypt from "bcrypt"
import { config } from "../../config/index.js"

const schemaConfigObject = {
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: {
    type: String,
    default: null,
    required: function (this: { provider?: string }) {
      return !this.provider
    }
  },
  tokens: {
    accessToken: { type: String, required: false, default: "" },
    refreshToken: { type: String, required: false, default: "" }
  },
  provider: {
    type: String,
    default: null,
    required: function (this: { password?: string }) {
      return !this.password
    }
  },
  providerUserId: { type: String, required: false, default: null },
  token_expires_in: { type: String, required: false, default: null }
}
const userSchema = new mongoose.Schema(schemaConfigObject, { timestamps: true })

userSchema.pre("save", async function () {
  const password = this.password
  if (password && this.isModified("password")) {
    this.password = await bcrypt.hash(password, config.bcryptRounds)
  }
})

export type UserModelType = InferRawDocType<typeof schemaConfigObject>

export default (mongoose.models["User"] as mongoose.Model<UserModelType>) ??
  mongoose.model<UserModelType>("User", userSchema)
