import UserModel from "../../../../db/models/user.model.js";
import { notifyUser } from "../../../../lib/notifications/notify-user.js";
import type { BroadcastParams } from "../admin.schema.js";

const BATCH_SIZE = 25;

export const sendBroadcast = async ({ title, message, tone, audience }: BroadcastParams) => {
  const users = await UserModel.find({
    suspendedAt: null,
    ...(audience === "all" ? {} : { "subscription.id": audience }),
  })
    .select("_id")
    .lean();
  const userIds = users.map(({ _id }) => _id.toString());

  void (async () => {
    for (let index = 0; index < userIds.length; index += BATCH_SIZE) {
      await Promise.all(
        userIds.slice(index, index + BATCH_SIZE).map((userId) =>
          notifyUser({
            userId,
            event: "announcement",
            email: ({ name, email }) => ({ name: "announcement", to: email, props: { name, title, message } }),
            inApp: { title, message, tone },
          }),
        ),
      );
    }
  })();

  return { recipients: userIds.length };
};
