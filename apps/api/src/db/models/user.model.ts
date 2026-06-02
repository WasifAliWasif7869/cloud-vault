import bcrypt from "bcrypt";
import mongoose, { type InferRawDocType } from "mongoose";
import { config } from "../../config/index.js";

const schemaConfigObject = {
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  profileImage: { type: String, required: false, default: null },
  parentDirectoryId: { type: mongoose.Types.ObjectId, required: true },
  password: {
    type: String,
    default: null,
    required: function (this: { provider?: string }) {
      return !this.provider;
    },
  },
  provider: {
    type: String,
    default: null,
    required: function (this: { password?: string }) {
      return !this.password;
    },
  },
  providerUserId: { type: String, required: false, default: null },
  subscription: { type: Object, required: true },
} as const;

const userSchema = new mongoose.Schema(schemaConfigObject, { timestamps: true });

type RawUserModelType = InferRawDocType<typeof schemaConfigObject>;
export type UserModelType = Omit<RawUserModelType, "profileImage"> & {
  profileImage: string | null;
};

userSchema.pre("save", async function () {
  if (this.isModified("password") && this.password) {
    this.password = await bcrypt.hash(this.password, config.bcryptRounds);
  }
});

const UserModel =
  (mongoose.models.User as mongoose.Model<UserModelType>) ??
  mongoose.model<UserModelType>("User", userSchema);

export default UserModel;
