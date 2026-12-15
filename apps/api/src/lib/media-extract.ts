import { spawn } from "node:child_process";
import { createWriteStream } from "node:fs";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import type { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import {
  OCR_DPI,
  OCR_LANGUAGES,
  OCR_MIN_PAGE_TEXT_LENGTH,
  SILENCE_MIN_SECONDS,
  SILENCE_NOISE_DB,
  TRANSCRIBE_SILENCE_SEARCH_SECONDS,
  TRANSCRIBE_WINDOW_SECONDS,
} from "../config/constants.js";
import { type TranscriptSegment, transcribeAudio } from "./ai-models.js";
import { getFileStream } from "./storage.js";

const AUDIO_SAMPLE_RATE = 16000;
const REMOTE_INPUT = ["-protocol_whitelist", "https,tls,tcp"];

interface ProbeResult {
  streams: { codec_type: string }[];
  format: { duration?: string };
}

const runProcess = (command: string, args: string[]) =>
  new Promise<Buffer>((resolve, reject) => {
    const child = spawn(command, args);
    const chunks: Buffer[] = [];
    let stderr = "";
    child.stdout.on("data", (chunk: Buffer) => chunks.push(chunk));
    child.stderr.on("data", (chunk) => {
      stderr = (stderr + chunk.toString()).slice(-4000);
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve(Buffer.concat(chunks));
      else reject(new Error(`${command} exited with code ${code}: ${stderr}`));
    });
  });

const withTempDir = async <T>(task: (dir: string) => Promise<T>) => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "cloudvault-embed-"));
  try {
    return await task(dir);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
};

export const probeMedia = async (url: string) => {
  const output = await runProcess("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "format=duration:stream=codec_type",
    "-of",
    "json",
    ...REMOTE_INPUT,
    url,
  ]);
  const { streams, format } = JSON.parse(output.toString()) as ProbeResult;
  return {
    duration: Number(format.duration ?? 0),
    hasAudio: streams.some((stream) => stream.codec_type === "audio"),
    hasVideo: streams.some((stream) => stream.codec_type === "video"),
  };
};

export const decodeAudioWindow = async (url: string, startSeconds: number, durationSeconds: number) => {
  const pcm = await runProcess("ffmpeg", [
    "-loglevel",
    "error",
    "-ss",
    String(startSeconds),
    "-t",
    String(durationSeconds),
    ...REMOTE_INPUT,
    "-i",
    url,
    "-vn",
    "-ac",
    "1",
    "-ar",
    String(AUDIO_SAMPLE_RATE),
    "-f",
    "f32le",
    "pipe:1",
  ]);
  return new Float32Array(pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + pcm.byteLength));
};

const scanAudio = async (url: string) => {
  const output = await runProcess("ffmpeg", [
    "-loglevel",
    "error",
    "-nostats",
    ...REMOTE_INPUT,
    "-i",
    url,
    "-vn",
    "-af",
    `silencedetect=noise=${SILENCE_NOISE_DB}dB:duration=${SILENCE_MIN_SECONDS},ametadata=mode=print:file=-`,
    "-progress",
    "pipe:1",
    "-f",
    "null",
    "-",
  ]);
  const silences: number[] = [];
  let silenceStart: number | null = null;
  let durationUs = 0;
  for (const line of output.toString().split("\n")) {
    const [key, value] = line.trim().split("=");
    const number = Number(value);
    if (!Number.isFinite(number)) continue;
    if (key === "lavfi.silence_start") silenceStart = number;
    if (key === "lavfi.silence_end" && silenceStart !== null) {
      silences.push((silenceStart + number) / 2);
      silenceStart = null;
    }
    if (key === "out_time_us") durationUs = Math.max(durationUs, number);
  }
  return { duration: durationUs / 1_000_000, silences };
};

const transcriptionWindows = (duration: number, silences: number[]) => {
  const windows: { start: number; end: number }[] = [];
  let start = 0;
  while (start + TRANSCRIBE_WINDOW_SECONDS < duration) {
    const target = start + TRANSCRIBE_WINDOW_SECONDS;
    const nearest = silences
      .filter((silence) => silence > start && Math.abs(silence - target) <= TRANSCRIBE_SILENCE_SEARCH_SECONDS)
      .sort((a, b) => Math.abs(a - target) - Math.abs(b - target))[0];
    const end = nearest ?? target;
    windows.push({ start, end });
    start = end;
  }
  windows.push({ start, end: duration });
  return windows;
};

export const transcribeMedia = async (url: string) => {
  const { duration, silences } = await scanAudio(url);
  const segments: TranscriptSegment[] = [];
  for (const { start, end } of transcriptionWindows(duration, silences)) {
    const samples = await decodeAudioWindow(url, start, end - start);
    if (samples.length) segments.push(...(await transcribeAudio(samples, start)));
  }
  return segments;
};

export type KeyframeOptions = {
  sceneThreshold: number;
  minGapSeconds: number;
  fallbackSeconds: number;
  maxFrames: number;
};
export type ImageDescription = { caption?: string; text?: string };
export type KeyframeVector = { timestamp: number; vector: number[] };
export type ImageEmbedding = { vector: number[] } & ImageDescription;
export type VideoScene = { start: number; end: number; description: string };
export type VideoAnalysis = { summary: string; timeline: VideoScene[]; onScreenText: string[]; tags: string[] };

export const extractKeyframes = (
  url: string,
  { sceneThreshold, minGapSeconds, fallbackSeconds, maxFrames }: KeyframeOptions,
) =>
  withTempDir(async (dir) => {
    const sinceLast = "t-prev_selected_t";
    const select = [
      "isnan(prev_selected_t)",
      `gte(${sinceLast}\\,${fallbackSeconds})`,
      `gt(scene\\,${sceneThreshold})*gte(${sinceLast}\\,${minGapSeconds})`,
    ].join("+");
    await runProcess("ffmpeg", [
      "-loglevel",
      "error",
      ...REMOTE_INPUT,
      "-i",
      url,
      "-vf",
      `scale=-2:336,select='${select}'`,
      "-fps_mode",
      "passthrough",
      "-enc_time_base",
      "1:1000",
      "-frame_pts",
      "1",
      "-frames:v",
      String(maxFrames),
      path.join(dir, "%d.png"),
    ]);
    const files = (await fs.readdir(dir))
      .filter((file) => file.endsWith(".png"))
      .sort((a, b) => Number.parseInt(a, 10) - Number.parseInt(b, 10));
    return await Promise.all(
      files.map(async (file) => ({
        timestamp: Number.parseInt(file, 10) / 1000,
        image: await fs.readFile(path.join(dir, file)),
      })),
    );
  });

const ocrPdfPage = async (pdfPath: string, page: number, dir: string) => {
  const imageBase = path.join(dir, `page-${page}`);
  await runProcess("pdftoppm", [
    "-png",
    "-r",
    String(OCR_DPI),
    "-f",
    String(page),
    "-l",
    String(page),
    "-singlefile",
    pdfPath,
    imageBase,
  ]);
  const text = await runProcess("tesseract", [`${imageBase}.png`, "-", "-l", OCR_LANGUAGES]);
  await fs.rm(`${imageBase}.png`, { force: true });
  return text.toString();
};

export const readPdfFilePages = (pdfPath: string) =>
  withTempDir(async (dir) => {
    const text = (await runProcess("pdftotext", ["-enc", "UTF-8", pdfPath, "-"])).toString();
    const pages = text.split("\f");
    if (text.endsWith("\f")) pages.pop();

    for (const [index, page] of pages.entries()) {
      if (page.replace(/\s/g, "").length >= OCR_MIN_PAGE_TEXT_LENGTH) continue;
      pages[index] = await ocrPdfPage(pdfPath, index + 1, dir);
    }
    return pages;
  });

export const extractPdfPages = (key: string) =>
  withTempDir(async (dir) => {
    const pdfPath = path.join(dir, "source.pdf");
    const object = await getFileStream(key);
    if (!object.Body) throw new Error(`Failed to read ${key}`);
    await pipeline(object.Body as Readable, createWriteStream(pdfPath));
    return await readPdfFilePages(pdfPath);
  });

export const extractPdfBufferPages = (buffer: Buffer) =>
  withTempDir(async (dir) => {
    const pdfPath = path.join(dir, "source.pdf");
    await fs.writeFile(pdfPath, buffer);
    return await readPdfFilePages(pdfPath);
  });
