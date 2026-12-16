import mongoose, { type PipelineStage } from "mongoose";
import {
  QDRANT_TEXT_COLLECTION,
  QDRANT_VISUAL_COLLECTION,
  SEARCH_CAPTION_SOLO_MIN_SCORE,
  SEARCH_MATCHES_PER_FILE,
  SEARCH_NAME_CONFIDENCE,
  SEARCH_TEXT_MAX_SCORE,
  SEARCH_TEXT_MIN_SCORE,
  SEARCH_VISUAL_BASELINE_PROMPTS,
  SEARCH_VISUAL_MAX_SCORE,
  SEARCH_VISUAL_MIN_SCORE,
  SEARCH_VISUAL_PROMPT_PREFIX,
  SEARCH_VISUAL_SOLO_MIN_SCORE,
} from "../../../../config/constants.js";
import { findDriveConnectors } from "../../../../db/models/connector.model.js";
import DocumentsModel from "../../../../db/models/documents.model.js";
import { inference } from "../../../../lib/inference.js";
import { getSettings } from "../../../../lib/settings/index.js";
import { ensureEmbeddingCollections, qdrantClient } from "../../../../qdrant/index.js";
import { type DocumentWithFile, serializeDocumentForClient } from "../../documents/documents.serializer.js";
import type { SearchDocumentsParams } from "../search.schema.js";

type PayloadValue = { kind: { case: string | undefined; value?: unknown } };
type MatchSource = "name" | "text" | "visual";
type QueryVector = { vector: number[]; scale: number };

export type SearchMatch = {
  source: MatchSource;
  score: number;
  confidence: number;
  kind?: string;
  text?: string;
  heading?: string;
  page?: number;
  startLine?: number;
  endLine?: number;
  timestamp?: number;
};

const SEMANTIC_SOURCES = [
  {
    source: "text",
    collectionName: QDRANT_TEXT_COLLECTION,
    minScore: SEARCH_TEXT_MIN_SCORE,
    maxScore: SEARCH_TEXT_MAX_SCORE,
  },
  {
    source: "visual",
    collectionName: QDRANT_VISUAL_COLLECTION,
    minScore: SEARCH_VISUAL_MIN_SCORE,
    maxScore: SEARCH_VISUAL_MAX_SCORE,
  },
] as const;

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const fromPayloadValue = ({ kind }: PayloadValue) => {
  if (kind.case === "integerValue") return Number(kind.value);
  if (kind.case === "stringValue" || kind.case === "doubleValue") return kind.value as string | number;
  return undefined;
};

const toConfidence = (score: number, minScore: number, maxScore: number) => {
  const position = Math.min(1, Math.max(0, (score - minScore) / (maxScore - minScore)));
  return getSettings().search.minConfidence + (1 - getSettings().search.minConfidence) * position;
};

const combineConfidence = (matches: SearchMatch[]) => {
  const bestBySource = new Map<MatchSource, number>();
  for (const { source, confidence } of matches) {
    bestBySource.set(source, Math.max(bestBySource.get(source) ?? 0, confidence));
  }
  return 1 - [...bestBySource.values()].reduce((miss, confidence) => miss * (1 - confidence), 1);
};

const standsAlone = ({ source, kind, score }: SearchMatch) => {
  if (source === "visual") return score >= SEARCH_VISUAL_SOLO_MIN_SCORE;
  if (source === "text" && kind === "caption") return score >= SEARCH_CAPTION_SOLO_MIN_SCORE;
  return true;
};

const isTrustworthy = (matches: SearchMatch[]) =>
  matches.some(standsAlone) || new Set(matches.map(({ source }) => source)).size > 1;

const toQueryVector = (vector: number[]): QueryVector => {
  const scale = Math.hypot(...vector);
  return { vector: vector.map((value) => value / scale), scale };
};

const visualContrast = (query: number[], baselines: number[][]) =>
  toQueryVector(
    query.map(
      (value, index) => value - baselines.reduce((sum, baseline) => sum + (baseline[index] ?? 0), 0) / baselines.length,
    ),
  );

const visibleDocumentStages = (userId: mongoose.Types.ObjectId): PipelineStage[] => [
  {
    $graphLookup: {
      from: "documents",
      startWith: "$parentId",
      connectFromField: "parentId",
      connectToField: "documentId",
      as: "trashedAncestors",
      maxDepth: 50,
      restrictSearchWithMatch: { userId, type: "folder" },
    },
  },
  { $match: { "trashedAncestors.trashed": { $ne: true } } },
  { $project: { trashedAncestors: 0 } },
];

const searchCollection = async (
  { source, collectionName, minScore, maxScore }: (typeof SEMANTIC_SOURCES)[number],
  { vector, scale }: QueryVector,
  fileIds: string[],
  signal: AbortSignal,
) => {
  const { result } = await qdrantClient.api("points").queryGroups(
    {
      collectionName,
      query: { variant: { case: "nearest", value: { variant: { case: "dense", value: { data: vector } } } } },
      filter: {
        must: [
          {
            conditionOneOf: {
              case: "field",
              value: { key: "fileId", match: { matchValue: { case: "keywords", value: { strings: fileIds } } } },
            },
          },
        ],
      },
      groupBy: "fileId",
      groupSize: BigInt(SEARCH_MATCHES_PER_FILE),
      limit: BigInt(getSettings().search.resultLimit),
      scoreThreshold: minScore / scale,
      withPayload: { selectorOptions: { case: "enable", value: true } },
    },
    { signal },
  );

  return (result?.groups ?? []).flatMap((group) =>
    group.hits.map((hit): [string, SearchMatch] => {
      const payload = Object.fromEntries(
        Object.entries(hit.payload).map(([key, value]) => [key, fromPayloadValue(value as PayloadValue)]),
      );
      const score = hit.score * scale;
      return [
        String(payload.fileId),
        {
          source,
          score,
          confidence: toConfidence(score, minScore, maxScore),
          kind: payload.kind as string | undefined,
          text: payload.text as string | undefined,
          heading: payload.heading as string | undefined,
          page: payload.page as number | undefined,
          startLine: payload.startLine as number | undefined,
          endLine: payload.endLine as number | undefined,
          timestamp: (payload.timestamp ?? payload.start) as number | undefined,
        },
      ];
    }),
  );
};

const resolveFolders = async (user: AuthUserType, parentIds: string[]) => {
  const userId = user._id.toString();
  const [folders, connectors] = await Promise.all([
    DocumentsModel.find({ userId, type: "folder", documentId: { $in: parentIds } }, { documentId: 1, name: 1 }).lean(),
    findDriveConnectors(userId).select("rootFolderId").lean(),
  ]);
  const names = new Map<string, string>([[user.rootFolderId.toString(), "My Files"]]);
  for (const connector of connectors) {
    if (connector.rootFolderId) names.set(connector.rootFolderId, "Google Drive");
  }
  for (const folder of folders) {
    if (folder.documentId && folder.name) names.set(folder.documentId, folder.name);
  }
  return names;
};

export const searchDocuments = async (user: AuthUserType, { q }: SearchDocumentsParams, signal: AbortSignal) => {
  const userId = new mongoose.Types.ObjectId(user._id);
  const visibleFileFilter = { userId, type: "file" as const, trashed: { $ne: true } };

  const [nameMatches, fileIds] = await Promise.all([
    DocumentsModel.aggregate<{ documentId: string }>([
      { $match: { ...visibleFileFilter, name: { $regex: escapeRegex(q), $options: "i" } } },
      { $sort: { updatedAt: -1 } },
      ...visibleDocumentStages(userId),
      { $limit: getSettings().search.resultLimit },
      { $project: { documentId: 1 } },
    ]),
    DocumentsModel.distinct("fileId", { ...visibleFileFilter, fileId: { $ne: null } }),
  ]);

  let semanticMatches: [string, SearchMatch][] = [];
  if (fileIds.length) {
    const { text, visual } = await inference.embedQuery(
      q,
      [`${SEARCH_VISUAL_PROMPT_PREFIX}${q}`, ...SEARCH_VISUAL_BASELINE_PROMPTS],
      signal,
    );
    const [visualQuery = [], ...baselines] = visual;
    const vectors = { text: toQueryVector(text), visual: visualContrast(visualQuery, baselines) };
    await ensureEmbeddingCollections();
    const ids = fileIds.map(String);
    const results = await Promise.all(
      SEMANTIC_SOURCES.map((source) => searchCollection(source, vectors[source.source], ids, signal)),
    );
    semanticMatches = results.flat();
  }

  signal.throwIfAborted();

  const matchesByFileId = Map.groupBy(semanticMatches, ([fileId]) => fileId);
  const documents = await DocumentsModel.aggregate<DocumentWithFile>([
    {
      $match: {
        ...visibleFileFilter,
        $or: [
          { documentId: { $in: nameMatches.map(({ documentId }) => documentId) } },
          { fileId: { $in: [...matchesByFileId.keys()].map((id) => new mongoose.Types.ObjectId(id)) } },
        ],
      },
    },
    ...visibleDocumentStages(userId),
    { $lookup: { from: "files", localField: "fileId", foreignField: "_id", as: "fileData" } },
    { $addFields: { file: { $ifNull: [{ $arrayElemAt: ["$fileData", 0] }, null] } } },
    { $project: { fileData: 0 } },
  ]);

  const nameMatchIds = new Set(nameMatches.map(({ documentId }) => documentId));
  const ranked = documents
    .map((doc) => {
      const matches = (matchesByFileId.get(String(doc.fileId)) ?? []).map(([, match]) => match);
      if (doc.documentId && nameMatchIds.has(doc.documentId)) {
        matches.push({ source: "name", score: 1, confidence: SEARCH_NAME_CONFIDENCE });
      }
      matches.sort((a, b) => b.confidence - a.confidence);
      return { doc, relevance: combineConfidence(matches), matches: matches.slice(0, SEARCH_MATCHES_PER_FILE + 1) };
    })
    .filter(({ matches }) => isTrustworthy(matches))
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, getSettings().search.resultLimit);

  signal.throwIfAborted();
  const folders = await resolveFolders(
    user,
    ranked.flatMap(({ doc }) => (doc.parentId ? [doc.parentId] : [])),
  );

  return Promise.all(
    ranked.map(async ({ doc, relevance, matches }) => ({
      ...(await serializeDocumentForClient(doc)),
      relevance,
      matches,
      folder: doc.parentId ? { id: doc.parentId, name: folders.get(doc.parentId) ?? null } : null,
    })),
  );
};
