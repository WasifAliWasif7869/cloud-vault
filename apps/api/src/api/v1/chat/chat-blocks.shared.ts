import mongoose from "mongoose";
import { CHAT_IMAGE_URL_TTL } from "../../../config/constants.js";
import type { ChatBlock } from "../../../db/models/chat-message.model.js";
import DocumentsModel from "../../../db/models/documents.model.js";
import { generateSignedUrl } from "../../../lib/storage.js";
import {
  type ClientDocument,
  type DocumentWithFile,
  serializeDocumentForClient,
} from "../documents/documents.serializer.js";

const loadDocuments = async (userId: string, documentIds: string[]) => {
  if (!documentIds.length) return new Map<string, ClientDocument>();
  const documents = await DocumentsModel.aggregate<DocumentWithFile>([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        documentId: { $in: [...new Set(documentIds)] },
        type: "file",
        trashed: { $ne: true },
      },
    },
    { $lookup: { from: "files", localField: "fileId", foreignField: "_id", as: "fileData" } },
    { $addFields: { file: { $ifNull: [{ $arrayElemAt: ["$fileData", 0] }, null] } } },
    { $project: { fileData: 0 } },
  ]);
  const serialized = await Promise.all(
    documents.map(async (document) => [document.documentId, await serializeDocumentForClient(document)] as const),
  );
  return new Map(serialized);
};

const loadImageUrls = async (blocks: ChatBlock[]) => {
  const images = blocks.flatMap((block) => (block.type === "image" ? [block] : []));
  const urls = await Promise.all(
    images.map(async ({ imageId, key }) => [imageId, await generateSignedUrl(key, CHAT_IMAGE_URL_TTL)] as const),
  );
  return new Map(urls);
};

export const resolveChatBlocks = async (userId: string, blocks: ChatBlock[]) => {
  const [documents, imageUrls] = await Promise.all([
    loadDocuments(
      userId,
      blocks.flatMap((block) => (block.type === "files" ? block.files.map(({ documentId }) => documentId) : [])),
    ),
    loadImageUrls(blocks),
  ]);

  return (block: ChatBlock) => {
    if (block.type === "files") {
      return {
        type: block.type,
        query: block.query,
        files: block.files.flatMap(({ documentId }) => {
          const document = documents.get(documentId);
          return document ? [document] : [];
        }),
      };
    }
    if (block.type === "image") {
      return {
        type: block.type,
        imageId: block.imageId,
        prompt: block.prompt,
        url: imageUrls.get(block.imageId) ?? null,
        width: block.width,
        height: block.height,
        documentId: block.documentId,
      };
    }
    return { type: block.type, app: block.app, section: block.section, label: block.label };
  };
};

export type ChatBlockResolver = Awaited<ReturnType<typeof resolveChatBlocks>>;
export type ClientChatBlock = ReturnType<ChatBlockResolver>;
