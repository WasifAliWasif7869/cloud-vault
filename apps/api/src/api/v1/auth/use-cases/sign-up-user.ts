import mongoose from "mongoose";
import { getPlanDefaults } from "../../../../config/plans.js";
import DirectoryModel from "../../../../db/models/documents.model.js";
import UserModel from "../../../../db/models/user.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { assertFeatureEnabled } from "../../../../lib/limits/index.js";
import { logger } from "../../../../lib/logger.js";
import { queueEmail } from "../../../../queues/send-email.js";
import { verifyEmailOTP } from "../../../../redis/auth-session.js";
import type { SignUpValues } from "../auth.schemas.js";

export const signUpUser = async (values: SignUpValues) => {
  assertFeatureEnabled("signups");
  const alreadyExists = await UserModel.exists({ email: values.email });
  if (alreadyExists) {
    throw AppError.badRequest("User with this email already exists");
  }
  const isValidOTP = await verifyEmailOTP(values.email, values.otp);
  if (!isValidOTP) {
    throw AppError.badRequest("Invalid OTP");
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  const [error, user] = await tryFn(async () => {
    const newUserObjectId = new mongoose.Types.ObjectId();

    const rootDirectory = new DirectoryModel({
      name: "rootNode",
      type: "folder",
      userId: newUserObjectId,
    });
    await rootDirectory.save({ session });

    const user = new UserModel({
      _id: newUserObjectId,
      name: values.name,
      email: values.email,
      password: values.password,
      subscription: getPlanDefaults("FREE"),
      rootFolderId: rootDirectory._id,
    });
    await user.save({ session });
    await session.commitTransaction();
    session.endSession();
    return user;
  });
  if (error) {
    logger.error({ err: error }, "Failed to sign up user");
    await session.abortTransaction();
    await session.endSession();
    throw AppError.internal("Something went wrong while creating your account");
  }

  await queueEmail({ name: "welcome", to: user.email, props: { name: user.name } }, { jobId: `welcome-${user.id}` });

  return user.toObject();
};
