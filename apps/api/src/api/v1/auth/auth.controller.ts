import bcrypt from "bcrypt";
import type { Request, Response } from "express";
import mongoose from "mongoose";
import { PROVIDERS } from "../../../config/constants.js";
import { config } from "../../../config/index.js";
import { PLANS } from "../../../config/plans.js";
import {
  default as DirectoryModel,
  default as DocumentsModel,
} from "../../../db/models/documents.model.js";
import UserModel from "../../../db/models/user.model.js";
import { tryFn } from "../../../lib/global-functions.js";
import {
  getGoogleAuthTokens,
  getRedirectUrl,
  verifyAndGetDetails,
} from "../../../lib/google-auth.js";
import { establishUserSession, generateOTP } from "../../../lib/session.js";
import { createOTPInRedis, verifyEmailOTP } from "../../../redis/auth-session.js";
import type { SignInValues, SignUpValues, VerifyEmailValues } from "./auth.schemas.js";

export const googleLoginHandler = (_req: Request, res: Response): void => {
  const url = getRedirectUrl();
  res.json({ success: true, message: "URL generated successfully!", url });
};

export const googleLoginCallbackHandler = async (req: Request, res: Response) => {
  const { code } = req.query as { code?: string };
  if (!code) {
    return res.badRequest("Missing authorization code");
  }

  const tokens = await getGoogleAuthTokens(code);
  if (!tokens?.id_token) {
    return res.unauthorized("Failed to exchange authorization code");
  }

  const userInfo = (await verifyAndGetDetails(tokens.id_token))?.getPayload();
  if (!userInfo?.email) {
    return res.unauthorized("Failed to exchange authorization code");
  }

  const existingUser = await UserModel.findOne({ email: userInfo.email });
  if (existingUser) {
    await establishUserSession(existingUser.toObject(), req, res);
    return res.redirect(`${config.frontendBaseUrl}/`);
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
    return res.internalServerError("Something went wrong while creating your account");
  }

  await establishUserSession(user.toObject(), req, res);
  res.redirect(`${config.frontendBaseUrl}/`);
};

export const signInHandler = async (req: Request, res: Response) => {
  const values = req.body as SignInValues;
  const user = await UserModel.findOne({
    email: values.email,
  });
  if (!user) {
    return res.badRequest("Invalid Credentials");
  }
  if (!user.password) {
    return res.badRequest("This account uses Google Sign-In. Please sign in with Google.");
  }
  const isValidPassword = await bcrypt.compare(values.password, user.password || "");
  if (!isValidPassword) {
    return res.badRequest("Invalid Credentials");
  }
  await establishUserSession(user.toObject(), req, res);

  return res.ok({ message: "Sign in Successfully" });
};

export const signUpHandler = async (req: Request, res: Response) => {
  const values = req.body as SignUpValues;
  const alreadyExists = await UserModel.exists({ email: values.email });
  if (alreadyExists) {
    return res.badRequest("User with this email already exists");
  }
  const isValidOTP = await verifyEmailOTP(values.email, values.otp);
  if (!isValidOTP) {
    return res.badRequest("Invalid OTP");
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
    return res.internalServerError("Something went wrong while creating your account");
  }

  await establishUserSession(user.toObject(), req, res);

  return res.ok({ message: "Sign up Successfully" });
};

export const verifyEmail = async (req: Request, res: Response) => {
  const { email: emailAddress } = req.body as VerifyEmailValues;

  const alreadyExists = await UserModel.exists({ email: emailAddress });
  if (alreadyExists) {
    return res.badRequest("User with this email already exists");
  }
  const otp = generateOTP();

  await createOTPInRedis(emailAddress, otp);
  return res.ok({ message: "OTP send Successfully" });
};
