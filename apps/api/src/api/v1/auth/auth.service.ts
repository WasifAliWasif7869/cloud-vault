import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { PROVIDERS } from "../../../config/constants.js";
import { PLANS } from "../../../config/plans.js";
import { default as DirectoryModel, default as DocumentsModel } from "../../../db/models/documents.model.js";
import UserModel from "../../../db/models/user.model.js";
import { AppError } from "../../../lib/app-error.js";
import { tryFn } from "../../../lib/global-functions.js";
import { getGoogleAuthTokens, getRedirectUrl, verifyAndGetDetails } from "../../../lib/google-auth.js";
import { generateOTP } from "../../../lib/session.js";
import { createOTPInRedis, verifyEmailOTP } from "../../../redis/auth-session.js";
import type { SignInValues, SignUpValues, VerifyEmailValues } from "./auth.schemas.js";

export const getGoogleLoginUrl = () => getRedirectUrl();

/**
 * Exchanges a Google OAuth code for the matching user, creating the account
 * (and its root directory) on first sign-in. Returns the plain user object
 * for the caller to establish a session with.
 */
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
      subscription: PLANS.FREE,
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

export const signInUser = async (values: SignInValues) => {
  const user = await UserModel.findOne({
    email: values.email,
  });
  if (!user) {
    throw AppError.badRequest("Invalid Credentials");
  }
  if (!user.password) {
    throw AppError.badRequest("This account uses Google Sign-In. Please sign in with Google.");
  }
  const isValidPassword = await bcrypt.compare(values.password, user.password || "");
  if (!isValidPassword) {
    throw AppError.badRequest("Invalid Credentials");
  }

  return user.toObject();
};

export const signUpUser = async (values: SignUpValues) => {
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
      subscription: PLANS.FREE,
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

export const sendVerificationOTP = async (values: VerifyEmailValues) => {
  const alreadyExists = await UserModel.exists({ email: values.email });
  if (alreadyExists) {
    throw AppError.badRequest("User with this email already exists");
  }
  const otp = generateOTP();
  await createOTPInRedis(values.email, otp);
};
