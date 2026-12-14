import type { PointId, Value } from "@qdrant/js-client-grpc";
import type { UploadedFile } from "express-fileupload";
import {
  CHAT_ATTACHMENT_MAX_CHARS,
  CHAT_MAX_ATTACHMENT_SIZE,
  QDRANT_TEXT_COLLECTION,
} from "../../../config/constants.js";
import type { ChatAttachment } from "../../../db/models/chat-message.model.js";
import DocumentsModel from "../../../db/models/documents.model.js";
import FileModel from "../../../db/models/file.model.js";
import { AppError } from "../../../lib/app-error.js";
import { formatBytes } from "../../../lib/global-functions.js";
import { extractPdfBufferPages, extractPdfPages } from "../../../lib/media-extract.js";
import { getFileText } from "../../../lib/storage.js";
import { ensureEmbeddingCollections, qdrantClient } from "../../../qdrant/index.js";
import { embeddingKind } from "../documents/embeddings.shared.js";

const TEXT_KINDS = new Set(["markdown", "code", "text"]);
const SCROLL_PAGE_SIZE = 256;

type StoredChunk = { index: number; text: string; page?: number };

const payloadString = (value?: Value) => (value?.kind.case === "stringValue" ? value.kind.value : undefined);

const payloadNumber = (value?: Value) => {
  if (value?.kind.case === "integerValue") return Number(value.kind.value);
  if (value?.kind.case === "doubleValue") return value.kind.value;
  return undefined;
};

const toAttachment = (
  file: Pick<ChatAttachment, "name" | "mimeType" | "size" | "source" | "documentId">,
  text: string,
): ChatAttachment => ({
  ...file,
  text: text.slice(0, CHAT_ATTACHMENT_MAX_CHARS),
  truncated: text.length > CHAT_ATTACHMENT_MAX_CHARS,
});

const joinPdfPages = (pages: string[]) =>
  pages.map((page, index) => `--- Page ${index + 1} ---\n${page.trim()}`).join("\n\n");

const joinStoredChunks = (chunks: StoredChunk[]) => {
  let page: number | undefined;
  return chunks
    .sort((a, b) => a.index - b.index)
    .map((chunk) => {
      const header = chunk.page !== undefined && chunk.page !== page ? `--- Page ${chunk.page} ---\n` : "";
      page = chunk.page ?? page;
      return `${header}${chunk.text}`;
    })
    .join("\n\n");
};

const readStoredText = async (fileId: string) => {
  await ensureEmbeddingCollections();
  const chunks: StoredChunk[] = [];
  let offset: PointId | undefined;
  do {
    const { result, nextPageOffset } = await qdrantClient.api("points").scroll({
      collectionName: QDRANT_TEXT_COLLECTION,
      filter: {
        must: [
          {
            conditionOneOf: {
              case: "field",
              value: { key: "fileId", match: { matchValue: { case: "keyword", value: fileId } } },
            },
          },
        ],
      },
      limit: SCROLL_PAGE_SIZE,
      offset,
      withPayload: { selectorOptions: { case: "enable", value: true } },
    });
    for (const { payload } of result) {
      const text = payloadString(payload.text);
      if (text) {
        chunks.push({ index: payloadNumber(payload.chunkIndex) ?? 0, text, page: payloadNumber(payload.page) });
      }
    }
    offset = nextPageOffset;
  } while (offset);
  return joinStoredChunks(chunks);
};

const ensureReadableSize = (name: string, size: number) => {
  if (size > CHAT_MAX_ATTACHMENT_SIZE) {
    throw new AppError(
      413,
      `${name} is larger than the ${formatBytes(CHAT_MAX_ATTACHMENT_SIZE)} chat attachment limit`,
    );
  }
};

const unsupported = (name: string) =>
  AppError.badRequest(`${name} can't be read by the AI. Attach text, code, Markdown, PDF, audio or video files.`);

const ensureText = (name: string, text: string) => {
  if (!text.trim()) throw AppError.badRequest(`No readable text was found in ${name}`);
  return text;
};

const readDocumentText = async (name: string, mimeType: string | null, fileId: string) => {
  const kind = embeddingKind(mimeType, name);
  if (!kind || kind === "image") throw unsupported(name);

  const file = await FileModel.findById(fileId).select("bucketKey size").lean();
  if (!file) throw AppError.notFound(`File not found: ${name}`);

  if (TEXT_KINDS.has(kind)) {
    ensureReadableSize(name, file.size ?? 0);
    return ensureText(name, await getFileText(file.bucketKey));
  }

  const stored = await readStoredText(fileId);
  if (stored.trim()) return stored;
  if (kind !== "pdf") {
    throw AppError.badRequest(`${name} hasn't been transcribed yet. Try again once it finishes processing.`);
  }
  ensureReadableSize(name, file.size ?? 0);
  return ensureText(name, joinPdfPages(await extractPdfPages(file.bucketKey)));
};

export const readChatDocuments = async (userId: string, documentIds: string[]) => {
  const uniqueIds = [...new Set(documentIds)];
  if (!uniqueIds.length) return [];

  const documents = await DocumentsModel.find({
    userId,
    documentId: { $in: uniqueIds },
    type: "file",
    trashed: false,
  }).lean();
  if (documents.length !== uniqueIds.length) throw AppError.notFound("Some files could not be found");
  if (documents.some((doc) => doc.source !== "uploaded" || !doc.fileId)) {
    throw AppError.badRequest("Only files uploaded to CloudVault can be attached");
  }

  return Promise.all(
    documents.map(async (doc) => {
      const name = doc.name ?? "file";
      const text = await readDocumentText(name, doc.mimeType ?? null, String(doc.fileId));
      return toAttachment(
        {
          name,
          mimeType: doc.mimeType ?? null,
          size: doc.size ?? 0,
          source: "cloudvault",
          documentId: doc.documentId ?? null,
        },
        text,
      );
    }),
  );
};

const readUploadText = async (file: UploadedFile) => {
  const kind = embeddingKind(file.mimetype, file.name);
  if (kind && TEXT_KINDS.has(kind)) return file.data.toString("utf8");
  if (kind === "pdf") return joinPdfPages(await extractPdfBufferPages(file.data));
  throw unsupported(file.name);
};

export const readChatUploads = (files: UploadedFile[]) =>
  Promise.all(
    files.map(async (file) =>
      toAttachment(
        { name: file.name, mimeType: file.mimetype || null, size: file.size, source: "upload", documentId: null },
        ensureText(file.name, await readUploadText(file)),
      ),
    ),
  );
