import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { PassThrough, Readable } from "node:stream";
import sharp from "sharp";
import type { DocumentsModelType } from "../db/models/documents.model.js";
import DocumentsModel from "../db/models/documents.model.js";
import { getOptimalInterval } from "./global-functions.js";
import { generateSignedUrl, getFileStream, uploadFileWithStream } from "./storage.js";

const FRAME_WIDTH = 160;
const GRID_COLUMNS = 5;
const GRID_ROWS = 5;
const FRAMES_PER_SHEET = GRID_COLUMNS * GRID_ROWS;

const runProcess = (command: string, args: string[]) =>
  new Promise<void>((resolve, reject) => {
    const child = spawn(command, args);
    let stderr = "";
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} exited with code ${code}: ${stderr}`));
    });
  });

const formatVttTimestamp = (totalSeconds: number) => {
  const clamped = Math.max(0, totalSeconds);
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = Math.floor(clamped % 60);
  const milliseconds = Math.round((clamped - Math.floor(clamped)) * 1000);
  const pad = (value: number, size = 2) => value.toString().padStart(size, "0");
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.${pad(milliseconds, 3)}`;
};

const generateImageThumbnail = async (document: DocumentsModelType, thumbnailKey: string) => {
  const response = await getFileStream(document.fileUri || "");
  if (!response.Body) throw new Error(`Failed to retrieve the image for document ${document._id}`);
  const sharpTransform = sharp()
    .rotate()
    .resize({ width: 300, height: 300, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 });
  const downloadedImageStream = response.Body as Readable;
  const resizedImageStream = new PassThrough();
  downloadedImageStream.pipe(sharpTransform).pipe(resizedImageStream);
  await uploadFileWithStream(thumbnailKey, resizedImageStream, "image/webp");
  await DocumentsModel.updateOne({ _id: document._id }, { $set: { thumbnail: thumbnailKey } });
};

const generateVideoStoryboard = async (document: DocumentsModelType, thumbnailKey: string) => {
  const signedUrl = await generateSignedUrl(document.fileUri!);
  if (!signedUrl) throw new Error(`Failed to sign the video url for document ${document._id}`);

  const { stdout } = spawn("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "format=duration",
    "-of",
    "default=noprint_wrappers=1:nokey=1",
    signedUrl,
  ]);

  const duration = await new Promise<number>((res) => {
    stdout.on("data", (data) => {
      res(parseFloat(data.toString()));
    });
  });

  const INTERVAL_SECONDS = getOptimalInterval(duration);
  const fpsValue = (1 / INTERVAL_SECONDS).toFixed(3);

  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), `storyboard-${document.documentId}-`));
  try {
    await runProcess("ffmpeg", [
      "-i",
      signedUrl,
      "-vf",
      `fps=${fpsValue},scale=${FRAME_WIDTH}:-2`,
      path.join(tempDir, "frame-%05d.png"),
    ]);

    const frameFiles = (await fs.readdir(tempDir))
      .filter((file) => file.startsWith("frame-") && file.endsWith(".png"))
      .sort();
    if (frameFiles.length === 0) throw new Error(`No frames extracted for document ${document._id}`);

    const firstFrameMeta = await sharp(path.join(tempDir, frameFiles[0]!)).metadata();
    const frameHeight = firstFrameMeta.height ?? Math.round((FRAME_WIDTH * 9) / 16);
    const totalFrames = frameFiles.length;
    const totalSheets = Math.ceil(totalFrames / FRAMES_PER_SHEET);

    const posterFrame = frameFiles[Math.floor(frameFiles.length / 2)]!;
    const posterBuffer = await sharp(path.join(tempDir, posterFrame))
      .resize({ width: 300, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();

    const spriteUris: string[] = [];
    for (let sheetIndex = 0; sheetIndex < totalSheets; sheetIndex++) {
      const sheetFrames = frameFiles.slice(sheetIndex * FRAMES_PER_SHEET, (sheetIndex + 1) * FRAMES_PER_SHEET);
      const rowsInSheet = Math.ceil(sheetFrames.length / GRID_COLUMNS);
      const spriteBuffer = await sharp({
        create: {
          width: FRAME_WIDTH * GRID_COLUMNS,
          height: frameHeight * rowsInSheet,
          channels: 4,
          background: { r: 0, g: 0, b: 0, alpha: 0 },
        },
      })
        .composite(
          sheetFrames.map((file, index) => ({
            input: path.join(tempDir, file),
            left: (index % GRID_COLUMNS) * FRAME_WIDTH,
            top: Math.floor(index / GRID_COLUMNS) * frameHeight,
          })),
        )
        .webp({ quality: 80 })
        .toBuffer();

      const spriteKey = `storyboards/${document.userId}/${document.documentId}/sprite-${sheetIndex}.webp`;
      await uploadFileWithStream(spriteKey, Readable.from(spriteBuffer), "image/webp");
      spriteUris.push(spriteKey);
    }

    let vttContent = "WEBVTT\n\n";
    for (let frameIndex = 0; frameIndex < totalFrames; frameIndex++) {
      const sheetIndex = Math.floor(frameIndex / FRAMES_PER_SHEET);
      const indexInSheet = frameIndex % FRAMES_PER_SHEET;
      const x = (indexInSheet % GRID_COLUMNS) * FRAME_WIDTH;
      const y = Math.floor(indexInSheet / GRID_COLUMNS) * frameHeight;
      const startTime = frameIndex * INTERVAL_SECONDS;
      const endTime = Math.min((frameIndex + 1) * INTERVAL_SECONDS, duration || (frameIndex + 1) * INTERVAL_SECONDS);
      const spriteName = path.basename(spriteUris[sheetIndex]!);
      vttContent += `${formatVttTimestamp(startTime)} --> ${formatVttTimestamp(endTime)}\n`;
      vttContent += `${spriteName}#xywh=${x},${y},${FRAME_WIDTH},${frameHeight}\n\n`;
    }

    const vttPath = path.join(tempDir, "storyboard.vtt");
    await fs.writeFile(vttPath, vttContent, "utf-8");
    const vttKey = `storyboards/${document.userId}/${document.documentId}/storyboard.vtt`;
    await uploadFileWithStream(vttKey, Readable.from(vttContent), "text/vtt");

    await uploadFileWithStream(thumbnailKey, Readable.from(posterBuffer), "image/webp");

    await DocumentsModel.updateOne(
      { _id: document._id },
      {
        $set: {
          thumbnail: thumbnailKey,
          meta: {
            storyboardVtt: vttKey,
            spriteUris,
            columns: GRID_COLUMNS,
            rows: GRID_ROWS,
            width: FRAME_WIDTH,
            height: frameHeight,
            totalFrames,
            interval: INTERVAL_SECONDS,
          },
        },
      },
    );
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
};

export const generateThumbnail = async (document: DocumentsModelType) => {
  const mimeType = document.mimeType || "";
  const thumbnailKey = `thumbnails/${document.userId}/${document.documentId}.webp`;
  if (mimeType.startsWith("image/")) {
    await generateImageThumbnail(document, thumbnailKey);
  } else if (mimeType.startsWith("video/")) {
    await generateVideoStoryboard(document, thumbnailKey);
  } else {
    console.info(`Document ${document._id} is of type ${mimeType}. Thumbnail generation not supported for this type.`);
  }
};
