import { createReadStream } from "node:fs";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { UnrecoverableError } from "bullmq";
import sharp from "sharp";
import { config } from "./config.ts";
import type { DocumentMeta } from "./jobs.ts";
import { getFileStream, uploadFileWithStream } from "./storage.ts";
import { runProcess } from "./video.ts";

const THUMBNAIL_RENDER_SIZE = 600;

const convertToPdf = async (sourceKey: string) => {
  const chunks: Buffer[] = [];
  for await (const chunk of await getFileStream(sourceKey)) chunks.push(chunk as Buffer);

  const form = new FormData();
  form.append("files", new Blob([new Uint8Array(Buffer.concat(chunks))]), path.basename(sourceKey));

  const response = await fetch(`${config.gotenbergUrl}/forms/libreoffice/convert`, {
    method: "POST",
    body: form,
    signal: AbortSignal.timeout(config.documentConversionTimeoutMs),
  });
  if (!response.ok) {
    const message = `Document conversion failed (${response.status}): ${await response.text()}`;
    throw response.status >= 400 && response.status < 500 ? new UnrecoverableError(message) : new Error(message);
  }
  return Buffer.from(await response.arrayBuffer());
};

const renderFirstPage = async (pdfPath: string, workDir: string) => {
  const outputBase = path.join(workDir, "page");
  await runProcess("pdftoppm", [
    "-png",
    "-f",
    "1",
    "-l",
    "1",
    "-singlefile",
    "-scale-to",
    String(THUMBNAIL_RENDER_SIZE),
    pdfPath,
    outputBase,
  ]);
  return sharp(`${outputBase}.png`)
    .flatten({ background: "#ffffff" })
    .resize({ width: 300, height: 300, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();
};

export const processDocument = async ({
  sourceKey,
  previewKey,
  thumbnailKey,
}: {
  sourceKey: string;
  previewKey: string;
  thumbnailKey: string;
}): Promise<DocumentMeta> => {
  const workDir = await fs.mkdtemp(path.join(os.tmpdir(), "document-"));
  try {
    const pdfPath = path.join(workDir, "preview.pdf");
    await fs.writeFile(pdfPath, await convertToPdf(sourceKey));

    const thumbnail = await renderFirstPage(pdfPath, workDir);
    await uploadFileWithStream(previewKey, createReadStream(pdfPath), "application/pdf");
    await uploadFileWithStream(thumbnailKey, Readable.from(thumbnail), "image/webp");

    return { previewKey };
  } finally {
    await fs.rm(workDir, { recursive: true, force: true });
  }
};
