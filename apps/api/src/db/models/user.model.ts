import type { UserLimitOverrides } from "@cloudvault/settings";
import bcrypt from "bcrypt";
import mongoose, { type InferRawDocType } from "mongoose";
import { config } from "../../config/index.js";
import type { NotificationPreferences } from "../../config/notifications.js";

export const USER_ROLES = ["user", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

const schemaConfigObject = {
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  profileImage: { type: String, required: false, default: null },
  rootFolderId: { type: mongoose.Types.ObjectId, required: true },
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
  // Only the channels a user has changed are stored; everything else falls back to the event defaults.
  notificationPreferences: { type: mongoose.Schema.Types.Mixed, required: false, default: {} },
  storageAlertSentAt: { type: Date, required: false, default: null },
  tourCompletedAt: { type: Date, required: false, default: null },
  role: { type: String, enum: USER_ROLES, required: false, default: "user" },
  suspendedAt: { type: Date, required: false, default: null },
  suspendedReason: { type: String, required: false, default: null },
  limitOverrides: { type: mongoose.Schema.Types.Mixed, required: false, default: {} },
  subscription: {
    id: { type: String, required: true },
    name: { type: String, required: true },
    billingPeriod: { type: String, required: true },
    totalStorageBytes: { type: Number, required: true },
    used: { type: Number, required: true, default: 0 },
    customerId: { type: String, required: false, default: null },
    subscriptionId: { type: String, required: false, default: null },
    status: { type: String, required: false, default: null },
    cancelAtPeriodEnd: { type: Boolean, required: false, default: false },
    currentPeriodEnd: { type: Number, required: false, default: null },
    card: {
      brand: { type: String, required: false, default: null },
      last4: { type: String, required: false, default: null },
      expMonth: { type: Number, required: false, default: null },
      expYear: { type: Number, required: false, default: null },
    },
  },
} as const;

const userSchema = new mongoose.Schema(schemaConfigObject, {
  timestamps: true,
});

export type UserCardType = {
  brand: string | null;
  last4: string | null;
  expMonth: number | null;
  expYear: number | null;
};

export type UserSubscriptionType = {
  id: string;
  name: string;
  billingPeriod: string;
  totalStorageBytes: number;
  used: number;
  customerId: string | null;
  subscriptionId: string | null;
  status: string | null;
  cancelAtPeriodEnd: boolean;
  currentPeriodEnd: number | null;
  card: UserCardType;
};

type RawUserModelType = InferRawDocType<typeof schemaConfigObject>;
export type UserModelType = Omit<
  RawUserModelType,
  "profileImage" | "subscription" | "notificationPreferences" | "role" | "limitOverrides" | "suspendedReason"
> & {
  profileImage: string | null;
  role?: UserRole | null;
  suspendedReason?: string | null;
  limitOverrides?: UserLimitOverrides | null;
  subscription: UserSubscriptionType;
  notificationPreferences?: NotificationPreferences | null;
};

userSchema.index({ "subscription.customerId": 1 });

userSchema.pre("save", async function () {
  if (this.isModified("password") && this.password) {
    this.password = await bcrypt.hash(this.password, config.bcryptRounds);
  }
});

const UserModel =
  (mongoose.models.User as mongoose.Model<UserModelType>) ?? mongoose.model<UserModelType>("User", userSchema);

export default UserModel;
