import type mongoose from "mongoose";
import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { buildZipLayout, partsInRange } from "../../../../lib/zip-layout.js";
import { drivePin, openPlannedFileRange, readSignedZipPlan, toLayoutEntries, uploadedPin } from "../zip-plan.shared.js";

const STALE_PLAN_MESSAGE = "A file in this ZIP changed or was deleted since the download started. Retry to rebuild it.";

const parseRange = (header: string | undefined, totalSize: number) => {
  if (!header) return { start: 0, end: totalSize - 1, partial: false };
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match || (!match[1] && !match[2])) throw new AppError(416, "Invalid Range header");
  const [, rawStart = "", rawEnd = ""] = match;
  const start = rawStart ? Number(rawStart) : Math.max(0, totalSize - Number(rawEnd));
  const end = rawStart && rawEnd ? Math.min(Number(rawEnd), totalSize - 1) : totalSize - 1;
  if (start > end || start >= totalSize) throw new AppError(416, "Requested range is outside the ZIP");
  return { start, end, partial: true };
};

export const prepareZipRange = async ({
  userId,
  plan: serializedPlan,
  signature,
  range,
}: {
  userId: string;
  plan: string;
  signature: string;
  range?: string;
}) => {
  const plan = readSignedZipPlan(serializedPlan, signature, userId);
  const layout = buildZipLayout(toLayoutEntries(plan));
  const { start, end, partial } = parseRange(range, layout.totalSize);

  const touched = partsInRange(layout, start, end).flatMap((part) => (part.kind === "file" ? [part.entryIndex] : []));
  const touchedEntries = touched.map((index) => plan.e[index]!);
  const documents = touchedEntries.length
    ? await DocumentsModel.find({ userId, documentId: { $in: touchedEntries.map((entry) => entry[2]) } })
        .select("documentId source connectorId fileId meta")
        .lean()
    : [];
  const documentsById = new Map(documents.map((doc) => [doc.documentId, doc]));

  const fileIds = documents.map((doc) => doc.fileId).filter((id): id is mongoose.Types.ObjectId => !!id);
  const files = fileIds.length
    ? await FileModel.find({ _id: { $in: fileIds } })
        .select("bucketKey")
        .lean()
    : [];
  const bucketKeyByFileId = new Map(files.map((file) => [file._id.toString(), file.bucketKey]));

  const resolved = new Map<number, { source: string | null; connectorId: string | null; bucketKey: string | null }>();
  touched.forEach((entryIndex, position) => {
    const entry = touchedEntries[position]!;
    const doc = documentsById.get(entry[2]);
    if (!doc) throw new AppError(409, STALE_PLAN_MESSAGE);
    const meta = (doc.meta ?? {}) as Record<string, unknown>;
    const currentPin =
      doc.source === "GoogleDrive"
        ? typeof meta.md5 === "string"
          ? drivePin(meta.md5)
          : null
        : doc.fileId
          ? uploadedPin(doc.fileId.toString())
          : null;
    if (currentPin !== entry[6]) throw new AppError(409, STALE_PLAN_MESSAGE);
    resolved.set(entryIndex, {
      source: doc.source ?? null,
      connectorId: doc.connectorId?.toString() ?? null,
      bucketKey: doc.fileId ? (bucketKeyByFileId.get(doc.fileId.toString()) ?? null) : null,
    });
  });

  return {
    layout,
    start,
    end,
    partial,
    name: plan.n,
    openFileRange: (entryIndex: number, from: number, to: number) =>
      openPlannedFileRange({
        userId,
        entry: plan.e[entryIndex]!,
        from,
        to,
        document: resolved.get(entryIndex)!,
      }),
  };
};
