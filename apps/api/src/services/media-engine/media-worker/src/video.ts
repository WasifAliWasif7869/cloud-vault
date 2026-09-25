import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import sharp from "sharp";
import type { StoryboardMeta } from "./jobs.ts";
import { generateSignedUrl, uploadFileWithStream } from "./storage.ts";

const FRAME_WIDTH = 160;
const GRID_COLUMNS = 5;
const GRID_ROWS = 5;
const FRAMES_PER_SHEET = GRID_COLUMNS * GRID_ROWS;

const runProcess = (command: string, args: string[]) =>
  new Promise<string>((resolve, reject) => {
    const child = spawn(command, args);
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve(stdout);
      else reject(new Error(`${command} exited with code ${code}: ${stderr}`));
    });
  });

const getOptimalInterval = (durationInSeconds: number): number => {
  if (durationInSeconds <= 30) return 0.5; // Smooth 0.5s for short clips/TikToks
  if (durationInSeconds <= 120) return 1; // 1s for short videos (2 mins)
  if (durationInSeconds <= 600) return 3; // 3s for medium videos (10 mins)
  if (durationInSeconds <= 1800) return 10; // 10s for long videos (30 mins)
  return 30; // 30s for movies/hours-long streams
};

export const generateVideoStoryboard = async ({
  sourceKey,
  thumbnailKey,
  spriteKeyPrefix,
}: {
  sourceKey: string;
  thumbnailKey: string;
  spriteKeyPrefix: string;
}): Promise<StoryboardMeta> => {
  const url = await generateSignedUrl(sourceKey);
  const probe = await runProcess("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "format=duration",
    "-of",
    "default=noprint_wrappers=1:nokey=1",
    url,
  ]);
  const duration = parseFloat(probe);

  const INTERVAL_SECONDS = getOptimalInterval(duration);
  const fpsValue = (1 / INTERVAL_SECONDS).toFixed(3);

  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "storyboard-"));
  try {
    await runProcess("ffmpeg", [
      "-i",
      url,
      "-vf",
      `fps=${fpsValue},scale=${FRAME_WIDTH}:-2`,
      path.join(tempDir, "frame-%05d.png"),
    ]);

    const frameFiles = (await fs.readdir(tempDir))
      .filter((file) => file.startsWith("frame-") && file.endsWith(".png"))
      .sort();
    if (frameFiles.length === 0) throw new Error("No frames extracted");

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

      const spriteKey = `${spriteKeyPrefix}/sprite-${sheetIndex}.webp`;
      await uploadFileWithStream(spriteKey, Readable.from(spriteBuffer), "image/webp");
      spriteUris.push(spriteKey);
    }

    await uploadFileWithStream(thumbnailKey, Readable.from(posterBuffer), "image/webp");

    return {
      spriteUris,
      columns: GRID_COLUMNS,
      rows: GRID_ROWS,
      width: FRAME_WIDTH,
      height: frameHeight,
      totalFrames,
      interval: INTERVAL_SECONDS,
      duration,
    };
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
};
