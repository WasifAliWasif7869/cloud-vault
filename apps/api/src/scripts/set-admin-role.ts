import mongoose from "mongoose";
import { connectToDB } from "../db/connection.js";
import UserModel from "../db/models/user.model.js";
import connectToRedis from "../redis/index.js";
import { invalidateCachedUser } from "../redis/user-cache.js";

const [email, flag] = process.argv.slice(2);
if (!email) {
  console.error("Usage: pnpm admin:grant <email> [--revoke]");
  process.exit(1);
}
const role = flag === "--revoke" ? "user" : "admin";

await connectToDB();
const redis = await connectToRedis();
const user = await UserModel.findOneAndUpdate(
  { email: email.trim().toLowerCase() },
  { $set: { role } },
  { returnDocument: "after" },
).lean();

if (user) {
  await invalidateCachedUser(user._id.toString());
  console.log(`${user.email} is now ${role === "admin" ? "an admin" : "a regular user"}`);
} else {
  console.error(`No account found for ${email}`);
  process.exitCode = 1;
}

await redis.subClient.quit();
await redis.pubClient.quit();
await mongoose.disconnect();
