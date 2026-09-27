import { randomUUID } from "node:crypto";
import { AppError } from "../../../lib/app-error.js";
import { assertStorageQuota } from "../documents/files.shared.js";

interface Transfer {
  userId: string;
  controller: AbortController;
  size: number;
}

const transfers = new Map<string, Transfer>();

export const startTransfer = (userId: string) => {
  const transferId = randomUUID();
  const controller = new AbortController();
  transfers.set(transferId, { userId, controller, size: 0 });
  return { transferId, signal: controller.signal };
};

export const finishTransfer = (transferId: string) => {
  transfers.delete(transferId);
};

export const cancelTransfer = (userId: string, transferId: string) => {
  const transfer = transfers.get(transferId);
  if (!transfer || transfer.userId !== userId) throw AppError.notFound("Transfer not found");
  transfer.controller.abort();
};

const reservedTransferBytes = (userId: string, excludeTransferId: string) => {
  let bytes = 0;
  for (const [transferId, transfer] of transfers) {
    if (transfer.userId === userId && transferId !== excludeTransferId) bytes += transfer.size;
  }
  return bytes;
};

export const reserveTransfer = async (user: AuthUserType, transferId: string, size: number) => {
  const transfer = transfers.get(transferId);
  if (!transfer) throw AppError.notFound("Transfer not found");
  transfer.size = size;
  await assertStorageQuota({ user, size: size + reservedTransferBytes(user._id.toString(), transferId) });
};

export const getBrowserStorage = async (user: AuthUserType) => {
  const { available } = await assertStorageQuota({ user, size: 0 });
  return Math.max(available - reservedTransferBytes(user._id.toString(), ""), 0);
};
