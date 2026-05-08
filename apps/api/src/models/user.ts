import mongoose from "mongoose"
import bcrypt from "bcrypt"

const BCRYPT_ROUNDS = process.env.BCRYPT_ROUNDS!

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: {
      type: String,
      required: function () {
        return !this.provider
      }
    },
    tokens: {
      accessToken: { type: String, required: false },
      refreshToken: { type: String, required: false }
    },
    provider: {
      type: String,
      required: function () {
        return !this.password
      }
    },
    providerUserId: { type: String, required: false },
    token_expires_in: { type: String, require: false }
  },
  { timestamps: true }
)

userSchema.pre("save", async function () {
  const password = this.password
  if (password && this.isModified("password")) {
    this.password = await bcrypt.hash(password, Number(BCRYPT_ROUNDS))
  }
})

export default mongoose.models.user || mongoose.model("User", userSchema)
