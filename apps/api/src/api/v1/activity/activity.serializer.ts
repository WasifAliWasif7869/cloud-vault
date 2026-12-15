import type { ActivityModelType } from "../../../db/models/activity.model.js";

type ActivityRecord = ActivityModelType & { _id: { toString(): string }; createdAt?: Date };

export const serializeActivityForClient = (activity: ActivityRecord) => ({
  id: activity._id.toString(),
  action: activity.action,
  category: activity.category,
  target: activity.targetName
    ? {
        id: activity.targetId ?? null,
        name: activity.targetName,
        type: activity.targetType ?? null,
        mimeType: activity.targetMimeType ?? null,
        source: activity.targetSource ?? null,
      }
    : null,
  location: (activity.location ?? []) as { id: string; name: string | null }[],
  metadata: activity.metadata instanceof Map ? Object.fromEntries(activity.metadata) : (activity.metadata ?? {}),
  context: {
    ip: activity.ip ?? null,
    browser: activity.browser ?? null,
    os: activity.os ?? null,
    deviceType: activity.deviceType ?? null,
  },
  createdAt: activity.createdAt ?? null,
});

export type ClientActivity = ReturnType<typeof serializeActivityForClient>;
