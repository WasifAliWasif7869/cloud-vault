import bcrypt from "bcrypt";
import UserModel from "../../../../db/models/user.model.js";
import { AppError } from "../../../../lib/app-error.js";
import type { SignInValues } from "../auth.schemas.js";
import { assertNotSuspended } from "../auth.shared.js";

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

  assertNotSuspended(user);
  return user.toObject();
};
