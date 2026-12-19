import { Distance, FieldType, QdrantClient } from "@qdrant/js-client-grpc";
import {
  QDRANT_TEXT_COLLECTION,
  QDRANT_VISUAL_COLLECTION,
  TEXT_EMBEDDING_DIMENSIONS,
  VISION_EMBEDDING_DIMENSIONS,
} from "../config/constants.js";
import { config } from "../config/index.js";
import { logger } from "../lib/logger.js";

export const qdrantClient = new QdrantClient({
  url: config.qdrantUrl,
  checkCompatibility: false,
});

export const EMBEDDING_COLLECTIONS = [
  { name: QDRANT_TEXT_COLLECTION, size: TEXT_EMBEDDING_DIMENSIONS },
  { name: QDRANT_VISUAL_COLLECTION, size: VISION_EMBEDDING_DIMENSIONS },
] as const;

let collectionsReady: Promise<void> | null = null;

const createCollection = async ({ name, size }: (typeof EMBEDDING_COLLECTIONS)[number]) => {
  const { result } = await qdrantClient.api("collections").collectionExists({ collectionName: name });
  if (result?.exists) return;

  await qdrantClient.api("collections").create({
    collectionName: name,
    vectorsConfig: {
      config: { case: "params", value: { size: BigInt(size), distance: Distance.Cosine } },
    },
  });
  await qdrantClient.api("points").createFieldIndex({
    collectionName: name,
    fieldName: "fileId",
    fieldType: FieldType.FieldTypeKeyword,
    wait: true,
  });
};

export const ensureEmbeddingCollections = () => {
  collectionsReady ??= Promise.all(EMBEDDING_COLLECTIONS.map(createCollection))
    .then(() => undefined)
    .catch((error) => {
      collectionsReady = null;
      throw error;
    });
  return collectionsReady;
};

async function connectToQdrant() {
  try {
    const { version } = await qdrantClient.api("service").healthCheck({});
    await ensureEmbeddingCollections();
    logger.info({ version }, "Connected to Qdrant");
  } catch (err) {
    logger.fatal({ err }, "Qdrant connection failed");
    process.exit(1);
  }
}

export default connectToQdrant;
