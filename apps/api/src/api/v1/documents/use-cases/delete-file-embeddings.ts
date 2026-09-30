import { EMBEDDING_COLLECTIONS, ensureEmbeddingCollections, qdrantClient } from "../../../../qdrant/index.js";

export const deleteFileEmbeddings = async (fileId: string) => {
  await ensureEmbeddingCollections();
  for (const { name } of EMBEDDING_COLLECTIONS) {
    await qdrantClient.api("points").delete({
      collectionName: name,
      wait: true,
      points: {
        pointsSelectorOneOf: {
          case: "filter",
          value: {
            must: [
              {
                conditionOneOf: {
                  case: "field",
                  value: { key: "fileId", match: { matchValue: { case: "keyword", value: fileId } } },
                },
              },
            ],
          },
        },
      },
    });
  }
};
