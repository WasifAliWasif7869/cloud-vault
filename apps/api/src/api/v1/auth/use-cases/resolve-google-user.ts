import mongoose from "mongoose";
import { PROVIDERS } from "../../../../config/constants.js";
import { getPlanDefaults } from "../../../../config/plans.js";
import DocumentsModel from "../../../../db/models/documents.model.js";
import UserModel from "../../../../db/models/user.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { getGoogleAuthTokens, verifyAndGetDetails } from "../../../../lib/google-auth.js";
import { assertFeatureEnabled } from "../../../../lib/limits/index.js";
import { logger } from "../../../../lib/logger.js";
import { queueEmail } from "../../../../queues/send-email.js";
import { assertNotSuspended } from "../auth.shared.js";

export const resolveGoogleUser = async (code?: string) => {
  assertFeatureEnabled("googleSignIn");
  if (!code) {
    throw AppError.badRequest("Missing authorization code");
  }

  const tokens = await getGoogleAuthTokens(code);
  if (!tokens?.id_token) {
    throw AppError.unauthorized("Failed to exchange authorization code");
  }

  const userInfo = (await verifyAndGetDetails(tokens.id_token))?.getPayload();
  if (!userInfo?.email) {
    throw AppError.unauthorized("Failed to exchange authorization code");
  }

  const existingUser = await UserModel.findOne({ email: userInfo.email });
  if (existingUser) {
    assertNotSuspended(existingUser);
    return { user: existingUser.toObject(), isNewUser: false };
  }
  assertFeatureEnabled("signups");

  const session = await mongoose.startSession();
  session.startTransaction();
  const [error, user] = await tryFn(async () => {
    const newUserOBjectId = new mongoose.Types.ObjectId();

    const rootDirectory = new DocumentsModel({
      name: "root",
      type: "folder",
      userId: newUserOBjectId,
    });
    await rootDirectory.save({ session });

    const user = new UserModel({
      name: userInfo.name || "",
      email: userInfo?.email,
      providerUserId: userInfo.sub,
      provider: PROVIDERS.GOOGLE,
      profileImage: userInfo.picture ?? null,
      subscription: getPlanDefaults("FREE"),
      rootFolderId: rootDirectory._id,
    });
    await user.save({ session });
    await session.commitTransaction();
    session.endSession();
    return user;
  });
  if (error) {
    logger.error({ err: error }, "Failed to resolve Google user");
    await session.abortTransaction();
    await session.endSession();
    throw AppError.internal("Something went wrong while creating your account");
  }

  await queueEmail({ name: "welcome", to: user.email, props: { name: user.name } }, { jobId: `welcome-${user.id}` });

  return { user: user.toObject(), isNewUser: true };
};
