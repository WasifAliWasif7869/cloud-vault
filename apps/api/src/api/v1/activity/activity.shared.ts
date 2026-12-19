import type { Request } from "express";
import mongoose from "mongoose";
import ActivityModel, { type ActivityAction, type ActivityCategory } from "../../../db/models/activity.model.js";
import DocumentsModel from "../../../db/models/documents.model.js";
import { tryFn } from "../../../lib/global-functions.js";
import { logger } from "../../../lib/logger.js";
import { emitActivityAdded } from "../../../types/socket.js";
import { serializeActivityForClient } from "./activity.serializer.js";

const CATEGORY_BY_PREFIX: Record<string, ActivityCategory> = {
  file: "files",
  folder: "files",
  upload: "files",
  auth: "security",
  security: "security",
  account: "account",
  integration: "integrations",
  billing: "billing",
};

export interface ActivityTarget {
  id?: string | null;
  name?: string | null;
  type?: string | null;
  mimeType?: string | null;
  source?: string | null;
  parentId?: string | null;
}

export interface DocumentLike {
  documentId?: string | null;
  name?: string | null;
  type?: string | null;
  mimeType?: string | null;
  source?: string | null;
  parentId?: string | null;
}

export const documentTarget = (document: DocumentLike): ActivityTarget => ({
  id: document.documentId ?? null,
  name: document.name ?? null,
  type: document.type ?? null,
  mimeType: document.mimeType ?? null,
  source: document.source ?? null,
  parentId: document.parentId ?? null,
});

interface LocationAggregationResult {
  documentId: string;
  name: string | null;
  ancestors: { documentId: string; name: string | null; level: number }[];
}

const resolveLocation = async (userId: string, parentId?: string | null) => {
  if (!parentId) return [];
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const [folder] = await DocumentsModel.aggregate<LocationAggregationResult>([
    { $match: { userId: userObjectId, documentId: parentId, type: "folder" } },
    {
      $graphLookup: {
        from: "documents",
        startWith: "$parentId",
        connectFromField: "parentId",
        connectToField: "documentId",
        depthField: "level",
        maxDepth: 50,
        restrictSearchWithMatch: { userId: userObjectId, type: "folder" },
        as: "ancestors",
      },
    },
    { $project: { documentId: 1, name: 1, "ancestors.documentId": 1, "ancestors.name": 1, "ancestors.level": 1 } },
  ]);
  if (!folder) return [];

  return [...folder.ancestors.sort((a, b) => b.level - a.level), folder].map(({ documentId, name }) => ({
    id: documentId,
    name,
  }));
};

export const documentAction = (
  document: DocumentLike,
  verb: "renamed" | "trashed" | "restored" | "deleted" | "moved",
): ActivityAction => (document.type === "folder" ? `folder.${verb}` : `file.${verb}`);

type ActivityInput = {
  action: ActivityAction;
  target?: ActivityTarget;
  metadata?: Record<string, unknown>;
  previousParentId?: string | null;
};

type ActivityDevice = { ip: string | null; browser: string | null; os: string | null; deviceType: string | null };

const insertActivity = async (
  userId: string,
  { action, target, metadata, previousParentId }: ActivityInput,
  device: ActivityDevice,
) => {
  const category = CATEGORY_BY_PREFIX[action.split(".")[0] ?? ""] ?? "account";

  const [error, activity] = await tryFn(async () =>
    ActivityModel.insertOne({
      userId: new mongoose.Types.ObjectId(userId),
      action,
      category,
      targetId: target?.id ?? null,
      targetName: target?.name ?? null,
      targetType: target?.type ?? null,
      targetMimeType: target?.mimeType ?? null,
      targetSource: target?.source ?? null,
      location: await resolveLocation(userId, target?.parentId),
      metadata: previousParentId
        ? { ...metadata, previousLocation: await resolveLocation(userId, previousParentId) }
        : (metadata ?? {}),
      ...device,
    }),
  );
  if (error) {
    logger.error({ err: error, userId, action }, "Failed to record activity");
    return;
  }

  emitActivityAdded(userId, serializeActivityForClient(activity.toObject()));
};

export const recordActivity = async (
  req: Request,
  { userId = req.user?._id, ...input }: ActivityInput & { userId?: string },
) => {
  if (!userId) return;
  const { ip, browser, os, device } = req.deviceDetails;
  await insertActivity(userId.toString(), input, {
    ip,
    browser: [browser.name, browser.major].filter(Boolean).join(" ") || null,
    os: [os.name, os.version].filter(Boolean).join(" ") || null,
    deviceType: device.type ?? "desktop",
  });
};

export const recordSystemActivity = (userId: string, input: ActivityInput) =>
  insertActivity(userId, input, { ip: null, browser: null, os: null, deviceType: null });
