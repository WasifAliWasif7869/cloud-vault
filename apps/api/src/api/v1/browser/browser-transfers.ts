import { randomUUID } from "node:crypto";
import { AppError } from "../../../lib/app-error.js";

interface Transfer {
  userId: string;
  controller: AbortController;
}

const transfers = new Map<string, Transfer>();

export const startTransfer = (userId: string) => {
  const transferId = randomUUID();
  const controller = new AbortController();
  transfers.set(transferId, { userId, controller });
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
