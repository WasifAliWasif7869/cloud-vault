import { getStorageUsage } from "../../api/v1/profile/use-cases/get-storage-usage.js";
import { STORAGE_ALERT_THRESHOLD } from "../../config/notifications.js";
import UserModel from "../../db/models/user.model.js";
import { formatBytes, tryFn } from "../global-functions.js";
import { notifyUser } from "./notify-user.js";

/**
 * Sends the "storage almost full" alert once each time usage crosses the threshold. The flag resets
 * when usage drops back below it (after deleting files or upgrading), so the next crossing alerts again.
 */
export const checkStorageAlert = async (userId: string) => {
  const [error] = await tryFn(async () => {
    const user = await UserModel.findById(userId).select("subscription limitOverrides storageAlertSentAt").lean();
    if (!user) return;

    const { used, total } = await getStorageUsage({
      _id: userId,
      subscription: user.subscription,
      limitOverrides: user.limitOverrides,
    });
    const isAlmostFull = total > 0 && used >= total * STORAGE_ALERT_THRESHOLD;

    if (!isAlmostFull) {
      if (user.storageAlertSentAt) await UserModel.updateOne({ _id: userId }, { $set: { storageAlertSentAt: null } });
      return;
    }

    const claimed = await UserModel.updateOne(
      { _id: userId, storageAlertSentAt: null },
      { $set: { storageAlertSentAt: new Date() } },
    );
    if (!claimed.modifiedCount) return;

    const percent = Math.min(100, Math.floor((used / total) * 100));
    await notifyUser({
      userId,
      event: "storageAlmostFull",
      email: ({ name, email }) => ({
        name: "storageAlmostFull",
        to: email,
        props: { name, usedBytes: used, totalBytes: total },
      }),
      inApp: {
        title: "Storage almost full",
        message: `You've used ${percent}% of your storage (${formatBytes(used)} of ${formatBytes(total)}).`,
        tone: "warning",
      },
    });
  });
  if (error) console.error(`Failed to check storage alert for user ${userId}:`, error);
};
