import mongoose from "mongoose";
import { PROVIDERS } from "../../../../config/constants.js";
import { getPlanDefaults } from "../../../../config/plans.js";
import DocumentsModel from "../../../../db/models/documents.model.js";
import UserModel from "../../../../db/models/user.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { getGoogleAuthTokens, verifyAndGetDetails } from "../../../../lib/google-auth.js";

export const resolveGoogleUser = async (code?: string) => {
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
    return existingUser.toObject();
  }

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
      parentDirectoryId: rootDirectory._id,
    });
    await user.save({ session });
    await session.commitTransaction();
    session.endSession();
    return user;
  });
  if (error) {
    console.error(error);
    await session.abortTransaction();
    await session.endSession();
    throw AppError.internal("Something went wrong while creating your account");
  }

  return user.toObject();
};
