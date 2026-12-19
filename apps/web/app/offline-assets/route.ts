import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const BUILD_DIR = path.join(process.cwd(), ".next");
const PRECACHED_ASSET = /\.(?:js|css|woff2?)$/;

const readManifest = async () => {
  const [buildId, files] = await Promise.all([
    readFile(path.join(BUILD_DIR, "BUILD_ID"), "utf8"),
    readdir(path.join(BUILD_DIR, "static"), { recursive: true }),
  ]);
  return {
    buildId: buildId.trim(),
    assets: files
      .filter((file) => PRECACHED_ASSET.test(file))
      .map((file) => `/_next/static/${file.split(path.sep).join("/")}`),
  };
};

let manifest: ReturnType<typeof readManifest> | null = null;

export const GET = async () => {
  manifest ??= readManifest().catch((error) => {
    manifest = null;
    throw error;
  });
  return Response.json(await manifest, {
    headers: { "Cache-Control": "no-store" },
  });
};
