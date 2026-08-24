/**
 * DEV-ONLY seed for the analytics dashboard.
 *
 * To remove before shipping to production:
 *   1. delete this directory (src/seed/)
 *   2. delete the "seed" script from package.json
 *
 * Nothing under src/ imports from this directory, so removing it cannot break
 * the app. Every record written here is tagged (documents carry meta.seeded,
 * files use a "seed:" hash prefix) so `--clean` only ever removes its own rows.
 *
 * Usage:
 *   pnpm seed          generate seed data for the first user in the database
 *   pnpm seed --clean  remove everything this script created
 *   pnpm seed --email you@example.com
 */
import mongoose from "mongoose";
import { connectToDB } from "../db/connection.js";
import DocumentsModel from "../db/models/documents.model.js";
import FileModel from "../db/models/file.model.js";
import UserModel from "../db/models/user.model.js";

const SEED_MARKER = "seeded";
const SEED_HASH_PREFIX = "seed:";
const TARGET_FILL_RATIO = 0.55;
const MONTHS_OF_HISTORY = 12;
const MAX_FILES = 400;

type FileKind = {
  mimeType: string;
  extension: string;
  weight: number;
  minSize: number;
  maxSize: number;
  hasDuration?: boolean;
  names: string[];
};

const KB = 1024;
const MB = 1024 * KB;

const FILE_KINDS: FileKind[] = [
  {
    mimeType: "image/jpeg",
    extension: "jpg",
    weight: 26,
    minSize: 180 * KB,
    maxSize: 6 * MB,
    names: ["beach-sunset", "team-offsite", "whiteboard", "receipt", "profile-shot", "conference"],
  },
  {
    mimeType: "image/png",
    extension: "png",
    weight: 14,
    minSize: 80 * KB,
    maxSize: 4 * MB,
    names: ["screenshot", "logo-mark", "wireframe", "chart-export", "icon-sheet"],
  },
  {
    mimeType: "video/mp4",
    extension: "mp4",
    weight: 8,
    minSize: 18 * MB,
    maxSize: 320 * MB,
    hasDuration: true,
    names: ["demo-recording", "standup", "product-walkthrough", "interview", "screen-capture"],
  },
  {
    mimeType: "audio/mpeg",
    extension: "mp3",
    weight: 6,
    minSize: 2 * MB,
    maxSize: 14 * MB,
    hasDuration: true,
    names: ["voice-memo", "podcast-draft", "call-recording", "soundtrack"],
  },
  {
    mimeType: "application/pdf",
    extension: "pdf",
    weight: 16,
    minSize: 150 * KB,
    maxSize: 18 * MB,
    names: ["invoice", "contract", "handbook", "spec-sheet", "annual-report", "boarding-pass"],
  },
  {
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    extension: "docx",
    weight: 8,
    minSize: 40 * KB,
    maxSize: 3 * MB,
    names: ["proposal", "meeting-notes", "policy-draft", "resume"],
  },
  {
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    extension: "xlsx",
    weight: 7,
    minSize: 30 * KB,
    maxSize: 5 * MB,
    names: ["budget", "forecast", "inventory", "timesheet"],
  },
  {
    mimeType: "application/zip",
    extension: "zip",
    weight: 5,
    minSize: 4 * MB,
    maxSize: 90 * MB,
    names: ["site-backup", "assets-bundle", "export", "archive"],
  },
  {
    mimeType: "text/markdown",
    extension: "md",
    weight: 6,
    minSize: 2 * KB,
    maxSize: 400 * KB,
    names: ["README", "changelog", "runbook", "notes"],
  },
  {
    mimeType: "application/json",
    extension: "json",
    weight: 4,
    minSize: 1 * KB,
    maxSize: 900 * KB,
    names: ["config", "dataset", "translations", "manifest"],
  },
];

const FOLDER_NAMES = [
  "Documents",
  "Photos",
  "Recordings",
  "Invoices",
  "Design Assets",
  "Archive",
  "Shared With Me",
  "Projects",
];

const SUBFOLDER_NAMES = ["2024", "2025", "Drafts", "Final", "Raw"];

/** Deterministic PRNG so repeated runs produce the same dataset. */
const createRandom = (seed: number) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const random = createRandom(20260824);

const randomInt = (min: number, max: number) => Math.floor(random() * (max - min + 1)) + min;

const pick = <T>(items: T[]): T => items[randomInt(0, items.length - 1)] as T;

const pickKind = (): FileKind => {
  const totalWeight = FILE_KINDS.reduce((sum, kind) => sum + kind.weight, 0);
  let roll = random() * totalWeight;
  for (const kind of FILE_KINDS) {
    roll -= kind.weight;
    if (roll <= 0) return kind;
  }
  return FILE_KINDS[0] as FileKind;
};

/**
 * Skews towards recent dates so the ingestion timeline has visible growth
 * instead of a flat line across the whole window.
 */
const randomDateWithinHistory = () => {
  const now = Date.now();
  const windowMs = MONTHS_OF_HISTORY * 30 * 24 * 60 * 60 * 1000;
  const skewed = random() ** 1.6;
  return new Date(now - skewed * windowMs);
};

const formatBytes = (bytes: number) => {
  if (bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const index = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / 1024 ** index).toFixed(1)} ${units[index]}`;
};

const resolveUser = async (email?: string) => {
  const user = email ? await UserModel.findOne({ email }).lean() : await UserModel.findOne().lean();
  if (!user) throw new Error(email ? `No user found with email ${email}` : "No users found in the database");
  return user;
};

const clean = async (userId: mongoose.Types.ObjectId) => {
  const documents = await DocumentsModel.deleteMany({ userId, [`meta.${SEED_MARKER}`]: true });
  const files = await FileModel.deleteMany({ hash: { $regex: `^${SEED_HASH_PREFIX}` } });
  console.info(`Removed ${documents.deletedCount} seeded document(s) and ${files.deletedCount} seeded file(s).`);
};

const seed = async (user: Awaited<ReturnType<typeof resolveUser>>) => {
  const userId = user._id;
  const rootId = user.rootFolderId.toString();
  const quota = user.subscription.totalStorageBytes;
  const budget = Math.floor(quota * TARGET_FILL_RATIO);

  const folders: { documentId: string; createdAt: Date }[] = [];
  const folderDocs = FOLDER_NAMES.map((name) => {
    const documentId = new mongoose.Types.ObjectId().toString();
    const createdAt = randomDateWithinHistory();
    folders.push({ documentId, createdAt });
    return {
      documentId,
      name,
      userId,
      parentId: rootId,
      type: "folder" as const,
      size: 0,
      source: "uploaded" as const,
      meta: { [SEED_MARKER]: true },
      createdAt,
      updatedAt: createdAt,
    };
  });

  // One level of nesting so folder-depth stats have something to report.
  const nestedDocs = folders.slice(0, 3).flatMap((parent) =>
    SUBFOLDER_NAMES.slice(0, 2).map((name) => {
      const documentId = new mongoose.Types.ObjectId().toString();
      const createdAt = new Date(parent.createdAt.getTime() + 60_000);
      folders.push({ documentId, createdAt });
      return {
        documentId,
        name,
        userId,
        parentId: parent.documentId,
        type: "folder" as const,
        size: 0,
        source: "uploaded" as const,
        meta: { [SEED_MARKER]: true },
        createdAt,
        updatedAt: createdAt,
      };
    }),
  );

  const fileRecords: Record<string, unknown>[] = [];
  const documentRecords: Record<string, unknown>[] = [];
  const duplicatePool: { fileId: mongoose.Types.ObjectId; size: number; kind: FileKind }[] = [];

  let usedBytes = 0;
  let duplicateBytes = 0;

  for (let index = 0; index < MAX_FILES; index++) {
    const kind = pickKind();
    const size = randomInt(kind.minSize, kind.maxSize);

    // Roughly one in eight files re-points at an existing blob so the
    // deduplication stats have real numbers behind them.
    const reuse = duplicatePool.length > 0 && random() < 0.12;
    if (!reuse && usedBytes + size > budget) break;

    const createdAt = randomDateWithinHistory();
    const documentId = new mongoose.Types.ObjectId().toString();
    const parent = random() < 0.75 && folders.length ? pick(folders).documentId : rootId;

    let fileId: mongoose.Types.ObjectId;
    let fileSize: number;
    let fileKind: FileKind;

    if (reuse) {
      const source = pick(duplicatePool);
      fileId = source.fileId;
      fileSize = source.size;
      fileKind = source.kind;
      duplicateBytes += fileSize;
    } else {
      fileId = new mongoose.Types.ObjectId();
      fileSize = size;
      fileKind = kind;
      usedBytes += size;
      fileRecords.push({
        _id: fileId,
        hash: `${SEED_HASH_PREFIX}${fileId.toString()}`,
        size,
        mimeType: kind.mimeType,
        bucketKey: `documents/${userId.toString()}/seed-${fileId.toString()}.${kind.extension}`,
        thumbnail: null,
        meta: {},
        refCount: 1,
        userCount: 1,
        createdAt,
        updatedAt: createdAt,
      });
      if (duplicatePool.length < 40) duplicatePool.push({ fileId, size, kind });
    }

    const trashed = random() < 0.06;
    const meta: Record<string, unknown> = { [SEED_MARKER]: true };
    if (fileKind.hasDuration) meta.duration = randomInt(20, 5400);

    documentRecords.push({
      documentId,
      name: `${pick(fileKind.names)}-${index + 1}.${fileKind.extension}`,
      userId,
      parentId: parent,
      type: "file",
      size: fileSize,
      mimeType: fileKind.mimeType,
      fileExtension: fileKind.extension,
      fileId,
      source: "uploaded",
      starred: random() < 0.1,
      trashed,
      trashedAt: trashed ? new Date(createdAt.getTime() + 86_400_000) : null,
      meta,
      createdAt,
      updatedAt: createdAt,
    });
  }

  await DocumentsModel.insertMany([...folderDocs, ...nestedDocs, ...documentRecords], { timestamps: false });
  await FileModel.insertMany(fileRecords, { timestamps: false });

  console.info(
    [
      `Seeded ${documentRecords.length} file(s) across ${folders.length} folder(s).`,
      `Stored bytes: ${formatBytes(usedBytes)} of ${formatBytes(quota)} quota.`,
      `Deduplicated references: ${formatBytes(duplicateBytes)} shown but not stored.`,
      `History spans the last ${MONTHS_OF_HISTORY} months.`,
    ].join("\n"),
  );
};

const main = async () => {
  const args = process.argv.slice(2);
  const emailIndex = args.indexOf("--email");
  const email = emailIndex >= 0 ? args[emailIndex + 1] : undefined;

  await connectToDB();
  const user = await resolveUser(email);
  console.info(`Target user: ${user.email}`);

  await clean(user._id);
  if (!args.includes("--clean")) await seed(user);

  await mongoose.disconnect();
};

main().catch(async (error: unknown) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
