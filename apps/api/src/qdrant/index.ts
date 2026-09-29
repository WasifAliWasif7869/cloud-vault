import { QdrantClient } from "@qdrant/js-client-grpc";
import { config } from "../config/index.js";

export const qdrantClient = new QdrantClient({
  url: config.qdrantUrl,
  checkCompatibility: false,
});

async function connectToQdrant() {
  try {
    const { version } = await qdrantClient.api("service").healthCheck({});
    console.log(`Successfully Connected to Qdrant (v${version})`);
  } catch (err) {
    console.error("Qdrant Connect Failed", err);
    process.exit(1);
  }
}

export default connectToQdrant;
