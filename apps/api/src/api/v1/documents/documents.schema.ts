import z from "zod";
import { MAX_UPLOAD_PARTS, PART_SIGN_BATCH_LIMIT } from "../../../config/constants.js";

export const uploadDocumentSchema = z.object({
  hash: z.string({ error: "hash is required" }).min(1, { error: "hash cannot be empty" }),
  totalParts: z
    .number({ error: "totalParts is required and must be a number" })
    .int({ error: "totalParts must be an integer" })
    .min(1, { error: "totalParts must be at least 1" }),
  filename: z.string({ error: "filename is required" }).min(1, { error: "filename cannot be empty" }),
  size: z.number({ error: "size is required and must be a number" }).positive({ error: "size must be greater than 0" }),
  mimeType: z.string({ error: "mimeType is required" }).min(1, { error: "mimeType cannot be empty" }),
  parentId: z.string({ error: "parentId must be a string" }).optional().nullable(),
});
export type UploadDocumentPayload = z.infer<typeof uploadDocumentSchema>;

export const listDocumentsParamsSchema = z.object({
  source: z.enum(["all", "uploaded", "drive", ""]).optional(),
  connectorId: z.string("connectorId must be a string").optional(),
  parentId: z.string("Id must be string").optional(),
  search: z.string().optional(),
  trashed: z.enum(["true", "false"], { error: "trashed must be one of true, false" }).optional(),
  recent: z.enum(["true", "false"], { error: "recent must be one of true, false" }).optional(),
});
export type ListDocumentsParams = z.infer<typeof listDocumentsParamsSchema>;

export const newFolderSchema = z.object({
  name: z.string("Invalid Name").min(1, "Folder Name is required"),
  parentId: z.string().optional().nullable(),
  source: z.enum(["uploaded", "drive"], { error: "source must be one of uploaded, drive" }),
  connectorId: z.string("connectorId must be a string").optional(),
});
export type NewFolderParams = z.infer<typeof newFolderSchema>;

export const moveDocumentsSchema = z.object({
  documentIds: z
    .array(z.string("documentIds must be strings").min(1, "documentIds cannot be empty"), {
      error: "documentIds is required",
    })
    .min(1, "Select at least one item to move")
    .max(500, "You can move up to 500 items at once"),
  targetParentId: z.string("targetParentId must be a string").nullable().optional(),
});
export type MoveDocumentsParams = z.infer<typeof moveDocumentsSchema>;

export const zipDocumentsSchema = z.object({
  documentIds: z
    .array(z.string("documentIds must be strings").min(1, "documentIds cannot be empty"), {
      error: "documentIds is required",
    })
    .min(1, "Select at least one item to download")
    .max(500, "You can download up to 500 selected items at once"),
  requestId: z.string("requestId must be a string").max(100, "requestId is too long").optional(),
});
export type ZipDocumentsParams = z.infer<typeof zipDocumentsSchema>;

export const zipRangeSchema = z.object({
  plan: z.string({ error: "plan is required" }).min(1, { error: "plan cannot be empty" }),
  signature: z.string({ error: "signature is required" }).min(1, { error: "signature cannot be empty" }),
});
export type ZipRangeParams = z.infer<typeof zipRangeSchema>;

export const renameDocumentSchema = z.object({ name: z.string("Invalid Name").min(1, "Name is required") });
export type RenameDocumentParams = z.infer<typeof renameDocumentSchema>;

export const stitchDocumentSchema = z.object({
  driveFileId: z
    .string({ error: "driveFileId is required" })
    .min(1, { error: "driveFileId cannot be empty" })
    .optional(),
});
export type StitchDocumentPayload = z.infer<typeof stitchDocumentSchema>;

export const initiateUploadSchema = z.object({
  name: z.string().min(1),
  size: z.coerce.number(),
  hash: z.string().min(1),
  partHashes: z
    .array(z.string().regex(/^[0-9a-f]{64}$/, { error: "partHashes must be SHA-256 hex digests" }))
    .max(MAX_UPLOAD_PARTS, { error: `Files can have at most ${MAX_UPLOAD_PARTS} parts` })
    .optional(),
  mimeType: z.string().nullable(),
  parentId: z.string().nullable().optional(),
  source: z.enum(["uploaded", "drive"], { error: "source must be one of uploaded, drive" }),
  connectorId: z.string("connectorId must be a string").optional(),
});
export type InitiateUploadPayload = z.infer<typeof initiateUploadSchema>;

export const signUploadPartsSchema = z.object({
  partNumbers: z
    .array(z.number().int().min(1, { error: "partNumbers must start at 1" }))
    .min(1, { error: "partNumbers cannot be empty" })
    .max(PART_SIGN_BATCH_LIMIT, { error: `At most ${PART_SIGN_BATCH_LIMIT} parts can be signed at once` }),
});
export type SignUploadPartsPayload = z.infer<typeof signUploadPartsSchema>;
