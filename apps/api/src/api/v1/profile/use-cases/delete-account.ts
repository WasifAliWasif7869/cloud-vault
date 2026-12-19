import bcrypt from "bcrypt";
import ActivityModel from "../../../../db/models/activity.model.js";
import BrowserBookmarkModel from "../../../../db/models/browser-bookmark.model.js";
import ChatModel from "../../../../db/models/chat.model.js";
import ChatMessageModel from "../../../../db/models/chat-message.model.js";
import { findDriveConnectors } from "../../../../db/models/connector.model.js";
import DocumentsModel from "../../../../db/models/documents.model.js";
import NotificationModel from "../../../../db/models/notification.model.js";
import UploadingDocuments from "../../../../db/models/uploading-documents.js";
import UserModel from "../../../../db/models/user.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { logger } from "../../../../lib/logger.js";
import { abortMultiPartUpload, BUCKET_PATHS, deleteFolderFromBucket } from "../../../../lib/storage.js";
import { detachCustomerPaymentMethods } from "../../../../lib/stripe/stripe.customers.js";
import { cancelStripeSubscription } from "../../../../lib/stripe/stripe.subscriptions.js";
import { bucketFileCleaner } from "../../../../queues/bucket-file-cleaner.js";
import { revokeAllRedisSessions, revokeRedisSession } from "../../../../redis/auth-session.js";
import { invalidateCachedUser } from "../../../../redis/user-cache.js";
import { releaseContainer } from "../../../../services/rbi-engine/container-manager.js";
import { emitSessionsRevoked } from "../../../../types/socket.js";
import { chatImageKey } from "../../chat/tools/generate-image.js";
import { releaseFileReferences } from "../../documents/files.shared.js";
import { cancelScheduledDeletion } from "../../documents/queues/delete-trashed-document.js";
import { collectBucketKeys } from "../../documents/use-cases/delete-document-permanently.js";
import { deleteDriveConnectorAndFiles } from "../../integrations/use-cases/delete-drive-connector.js";
import { CANCELED_STATUSES } from "../../payments/payments.shared.js";
import type { DeleteAccountValues } from "../profile.schema.js";

const isMissingStripeResource = (error: unknown) =>
  typeof error === "object" && error !== null && (error as { code?: string }).code === "resource_missing";

const verifyIdentity = async (user: { password?: string | null; email: string }, data: DeleteAccountValues) => {
  if (data.confirmation.trim().toLowerCase() !== user.email.toLowerCase()) {
    throw AppError.badRequest("Type your email address exactly to confirm");
  }
  if (!user.password) return;
  if (!data.password || !(await bcrypt.compare(data.password, user.password))) {
    throw AppError.badRequest("Password is incorrect");
  }
};

const stopBilling = async ({
  subscriptionId,
  customerId,
  status,
}: {
  subscriptionId: string | null;
  customerId: string | null;
  status: string | null;
}) => {
  if (subscriptionId && !CANCELED_STATUSES.includes(status ?? "")) {
    const [error] = await tryFn(() => cancelStripeSubscription(subscriptionId));
    if (error && !isMissingStripeResource(error)) {
      logger.error({ err: error, subscriptionId }, "Failed to cancel subscription on account deletion");
      throw AppError.internal("Unable to cancel your subscription. Your account was not deleted.");
    }
  }
  if (customerId) {
    const [error] = await tryFn(() => detachCustomerPaymentMethods(customerId));
    if (error) logger.error({ err: error, customerId }, "Failed to detach payment methods");
  }
};

const deleteUploadedDocuments = async (userId: string) => {
  const documents = await DocumentsModel.find({ userId }).lean();
  for (const document of documents) {
    if (document.trashed && document.documentId) {
      await cancelScheduledDeletion({ userId, documentId: document.documentId });
    }
    for (const key of collectBucketKeys(document)) {
      await bucketFileCleaner.add("bucketFileCleaner", { key });
    }
  }
  await DocumentsModel.deleteMany({ userId });
  await releaseFileReferences(documents.flatMap((document) => (document.fileId ? [document.fileId] : [])));
};

const abortPendingUploads = async (userId: string) => {
  const uploads = await UploadingDocuments.find({ userId, source: "uploaded" }).lean();
  for (const upload of uploads) {
    if (!upload.bucketKey || !upload.uploadId) continue;
    const [error] = await tryFn(() =>
      abortMultiPartUpload({ bucketKey: upload.bucketKey!, uploadId: upload.uploadId! }),
    );
    if (error) logger.error({ err: error, uploadId: upload._id.toString() }, "Failed to abort upload");
  }
  await UploadingDocuments.deleteMany({ userId });
};

const deleteChats = async (userId: string) => {
  const chats = await ChatModel.find({ userId }).select("_id").lean();
  for (const chat of chats) {
    const [error] = await tryFn(() => deleteFolderFromBucket(chatImageKey(userId, chat._id.toString())));
    if (error) logger.error({ err: error, chatId: chat._id.toString() }, "Failed to delete chat images");
  }
  await ChatMessageModel.deleteMany({ userId });
  await ChatModel.deleteMany({ userId });
};

export const purgeUserAccount = async (userId: string) => {
  const user = await UserModel.findById(userId).lean();
  if (!user) {
    throw AppError.notFound("User not found");
  }

  await stopBilling(user.subscription);

  const [browserError] = await tryFn(() => releaseContainer(userId));
  if (browserError) logger.error({ err: browserError, userId }, "Failed to stop browser");

  for (const connector of await findDriveConnectors(userId)) {
    await deleteDriveConnectorAndFiles(userId, connector._id.toString());
  }

  await abortPendingUploads(userId);
  await deleteUploadedDocuments(userId);
  await deleteChats(userId);
  await BrowserBookmarkModel.deleteMany({ userId });
  await ActivityModel.deleteMany({ userId });
  await NotificationModel.deleteMany({ userId });

  if (user.profileImage && BUCKET_PATHS.some((path) => user.profileImage!.startsWith(path))) {
    await bucketFileCleaner.add("bucketFileCleaner", { key: user.profileImage });
  }

  await UserModel.deleteOne({ _id: user._id });
  await invalidateCachedUser(userId);

  const revokedSessionIds = (await revokeAllRedisSessions(userId, "")) ?? [];
  emitSessionsRevoked(userId, revokedSessionIds);
};

export const deleteAccount = async (currentUser: AuthUserType, currentSessionId: string, data: DeleteAccountValues) => {
  const user = await UserModel.findById(currentUser._id).lean();
  if (!user) {
    throw AppError.notFound("User not found");
  }
  const userId = user._id.toString();

  await verifyIdentity(user, data);
  await purgeUserAccount(userId);
  await revokeRedisSession({ hashedSessionId: currentSessionId, userId });
};
