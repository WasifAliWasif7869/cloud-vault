import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { UnrecoverableError } from "bullmq";
import sharp from "sharp";
import { decoderArgs, detectVideoEncoder, encoderTuningArgs, type VideoEncoder, videoCodecArgs } from "./encoder.ts";
import type { CaptionTrack, VideoMeta } from "./jobs.ts";
import { generateSignedUrl, uploadDirectory } from "./storage.ts";

const RENDITIONS = [
  { height: 1080, maxrate: 5000 },
  { height: 720, maxrate: 2800 },
  { height: 480, maxrate: 1400 },
  { height: 144, maxrate: 250 },
];
const SEGMENT_SECONDS = 6;
const POSTER_WIDTH = 640;
const TILE_WIDTH = 240;
const GRID_COLUMNS = 5;
const GRID_ROWS = 5;
const FRAMES_PER_SHEET = GRID_COLUMNS * GRID_ROWS;
const AUDIO_GROUP = "audio";
const LANGUAGE_CODE = /^[a-z]{2,3}(-[a-z0-9]+)*$/i;
const languageNames = new Intl.DisplayNames(["en"], { type: "language" });
const CAPTIONS_DIR = "captions";
// Bitmap formats (PGS, VobSub, DVB) can't be converted to WebVTT without OCR.
const TEXT_SUBTITLE_CODECS = new Set(["subrip", "srt", "ass", "ssa", "webvtt", "mov_text", "text", "subviewer"]);

interface ProbeResult {
  streams: {
    codec_type: string;
    codec_name?: string;
    width?: number;
    height?: number;
    side_data_list?: { rotation?: number }[];
    tags?: { language?: string; title?: string };
    disposition?: { default?: number; forced?: number };
  }[];
  format: { duration?: string };
}

interface MediaTrack {
  label: string;
  language: string | null;
  isDefault: boolean;
  isForced: boolean;
}

interface SubtitleTrack extends MediaTrack {
  subtitleIndex: number;
}

const toMediaTracks = (streams: ProbeResult["streams"]): MediaTrack[] => {
  const parsed = streams.map((stream) => {
    const tag = stream.tags?.language?.trim();
    const language = tag && tag !== "und" && LANGUAGE_CODE.test(tag) ? tag : null;
    const name = language ? languageNames.of(language) : null;
    return {
      language,
      languageName: name && name !== language ? name : null,
      title: stream.tags?.title?.replace(/["\r\n]/g, "").trim() || null,
      isDefault: stream.disposition?.default === 1,
      isForced: stream.disposition?.forced === 1,
    };
  });
  const titleCounts = new Map<string, number>();
  for (const { title } of parsed) if (title) titleCounts.set(title, (titleCounts.get(title) ?? 0) + 1);

  const labels = parsed.map(({ languageName, title }, index) => {
    const distinctTitle = title && titleCounts.get(title) === 1 && title !== languageName ? title : null;
    if (languageName && distinctTitle) return `${languageName} (${distinctTitle})`;
    return languageName ?? distinctTitle ?? title ?? `Track ${index + 1}`;
  });
  const labelCounts = new Map<string, number>();
  return parsed.map(({ language, isDefault, isForced }, index) => {
    const label = labels[index]!;
    const seen = (labelCounts.get(label) ?? 0) + 1;
    labelCounts.set(label, seen);
    const isRepeated = labels.filter((other) => other === label).length > 1;
    return { label: isRepeated ? `${label} ${seen}` : label, language, isDefault, isForced };
  });
};

const toSubtitleTracks = (streams: ProbeResult["streams"]): SubtitleTrack[] => {
  const textStreams = streams
    .map((stream, subtitleIndex) => ({ stream, subtitleIndex }))
    .filter(({ stream }) => TEXT_SUBTITLE_CODECS.has(stream.codec_name ?? ""));
  return toMediaTracks(textStreams.map(({ stream }) => stream)).map((track, index) => ({
    ...track,
    subtitleIndex: textStreams[index]!.subtitleIndex,
  }));
};

const labelAudioRenditions = async (outputDir: string, tracks: MediaTrack[]) => {
  if (!tracks.length) return;
  const masterPath = path.join(outputDir, "master.m3u8");
  const master = await fs.readFile(masterPath, "utf8");
  const labelled = master.split("\n").map((line) => {
    const index = line.match(/^#EXT-X-MEDIA:TYPE=AUDIO,.*URI="audio_(\d+)\.m3u8"/)?.[1];
    const track = index === undefined ? undefined : tracks[Number(index)];
    return track ? line.replace(/NAME="[^"]*"/, `NAME="${track.label}"`) : line;
  });
  await fs.writeFile(masterPath, labelled.join("\n"));
};

const SIGNED_QUERY = /(https?:\/\/[^\s?]+)\?[^\s:]*/g;

export const runProcess = (command: string, args: string[], onStdout?: (chunk: string) => void) =>
  new Promise<string>((resolve, reject) => {
    const child = spawn(command, args);
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      if (onStdout) onStdout(chunk.toString());
      else stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr = (stderr + chunk.toString()).slice(-4000);
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve(stdout);
      // ffmpeg prefixes input errors with the full presigned URL; drop its query string so the
      // actual reason survives log truncation and the signature never lands in logs.
      else reject(new Error(`${command} exited with code ${code}: ${stderr.replace(SIGNED_QUERY, "$1")}`));
    });
  });

const getOptimalInterval = (durationInSeconds: number): number => {
  if (durationInSeconds <= 120) return 1;
  if (durationInSeconds <= 600) return 2;
  if (durationInSeconds <= 1800) return 5;
  if (durationInSeconds <= 7200) return 10;
  return 20;
};

const probeVideo = async (url: string) => {
  const output = await runProcess("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "stream=codec_type,codec_name,width,height:stream_tags=language,title:stream_disposition=default,forced:stream_side_data=rotation:format=duration",
    "-of",
    "json",
    url,
  ]).catch((error: Error) => {
    throw /Server returned 4\d\d/.test(error.message) ? new UnrecoverableError(error.message) : error;
  });
  const probe = JSON.parse(output) as ProbeResult;
  const video = probe.streams.find((stream) => stream.codec_type === "video");
  const duration = Number(probe.format.duration);
  if (!video?.width || !video.height || !Number.isFinite(duration) || duration <= 0) {
    throw new UnrecoverableError("The file has no decodable video stream");
  }
  const rotated = Math.abs(video.side_data_list?.find((data) => data.rotation !== undefined)?.rotation ?? 0) === 90;
  const audioStreams = probe.streams.filter((stream) => stream.codec_type === "audio");
  const subtitleStreams = probe.streams.filter((stream) => stream.codec_type === "subtitle");
  const result = {
    width: rotated ? video.height : video.width,
    height: rotated ? video.width : video.height,
    duration,
    audioTracks: toMediaTracks(audioStreams),
    subtitleTracks: toSubtitleTracks(subtitleStreams),
  };
  console.info("video probed", {
    videoCodec: video.codec_name,
    width: result.width,
    height: result.height,
    rotated,
    duration,
    audioTracks: result.audioTracks.map((track, index) => ({ ...track, codec: audioStreams[index]?.codec_name })),
    subtitleTracks: result.subtitleTracks.map(({ subtitleIndex, ...track }) => ({
      ...track,
      codec: subtitleStreams[subtitleIndex]?.codec_name,
    })),
    skippedSubtitleCodecs: subtitleStreams
      .filter((stream) => !TEXT_SUBTITLE_CODECS.has(stream.codec_name ?? ""))
      .map((stream) => stream.codec_name ?? "unknown"),
  });
  return result;
};

const trackTranscodeProgress = (duration: number, onProgress: (percent: number) => void) => {
  let reported = -1;
  return (chunk: string) => {
    const matches = [...chunk.matchAll(/^out_time_us=(\d+)$/gm)];
    const outTime = Number(matches.at(-1)?.[1]);
    if (!Number.isFinite(outTime)) return;
    const percent = Math.min(99, Math.floor((outTime / 1_000_000 / duration) * 100));
    if (percent <= reported) return;
    reported = percent;
    onProgress(percent);
  };
};

const formatVttTimestamp = (totalSeconds: number) => {
  const clamped = Math.max(0, totalSeconds);
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = Math.floor(clamped % 60);
  const milliseconds = Math.round((clamped - Math.floor(clamped)) * 1000);
  const pad = (value: number, size = 2) => value.toString().padStart(size, "0");
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.${pad(milliseconds, 3)}`;
};

const buildStoryboardVtt = (sheets: string[], tileHeight: number, interval: number, duration: number) => {
  const totalFrames = Math.min(Math.ceil(duration / interval), sheets.length * FRAMES_PER_SHEET);
  let vtt = "WEBVTT\n\n";
  for (let frameIndex = 0; frameIndex < totalFrames; frameIndex++) {
    const indexInSheet = frameIndex % FRAMES_PER_SHEET;
    const x = (indexInSheet % GRID_COLUMNS) * TILE_WIDTH;
    const y = Math.floor(indexInSheet / GRID_COLUMNS) * tileHeight;
    const start = frameIndex * interval;
    const end = Math.min(start + interval, duration);
    vtt += `${formatVttTimestamp(start)} --> ${formatVttTimestamp(end)}\n`;
    vtt += `storyboards/${sheets[Math.floor(frameIndex / FRAMES_PER_SHEET)]}#xywh=${x},${y},${TILE_WIDTH},${tileHeight}\n\n`;
  }
  return vtt;
};

const extractCaptions = async (url: string, outputDir: string, tracks: SubtitleTrack[]): Promise<CaptionTrack[]> => {
  if (!tracks.length) return [];
  const captionsDir = path.join(outputDir, CAPTIONS_DIR);
  await fs.mkdir(captionsDir, { recursive: true });
  const files = tracks.map((_, index) => `caption_${index}.vtt`);
  try {
    await runProcess("ffmpeg", [
      "-v",
      "error",
      "-reconnect",
      "1",
      "-reconnect_on_network_error",
      "1",
      "-reconnect_delay_max",
      "10",
      "-i",
      url,
      ...tracks.flatMap(({ subtitleIndex }, index) => [
        "-map",
        `0:s:${subtitleIndex}`,
        "-c:s",
        "webvtt",
        "-f",
        "webvtt",
        path.join(captionsDir, files[index]!),
      ]),
    ]);
  } catch (error) {
    // Captions are optional; a broken subtitle stream must not fail the whole video.
    console.warn("caption extraction failed, continuing without captions", {
      error: (error as Error).message.slice(0, 300),
    });
    await fs.rm(captionsDir, { recursive: true, force: true });
    return [];
  }

  const captions: CaptionTrack[] = [];
  for (const [index, track] of tracks.entries()) {
    const filePath = path.join(captionsDir, files[index]!);
    const content = await fs.readFile(filePath, "utf8").catch(() => "");
    if (!content.includes("-->")) {
      await fs.rm(filePath, { force: true });
      continue;
    }
    const { label, language, isDefault, isForced } = track;
    captions.push({ file: `${CAPTIONS_DIR}/${files[index]}`, label, language, isDefault, isForced });
  }
  console.info("captions extracted", {
    requested: tracks.length,
    extracted: captions.map(({ file, label, language }) => ({ file, label, language })),
    empty: tracks.length - captions.length,
  });
  return captions;
};

const buildTranscodeArgs = (
  url: string,
  outputDir: string,
  source: Awaited<ReturnType<typeof probeVideo>>,
  interval: number,
  encoder: VideoEncoder,
) => {
  const shortSide = Math.min(source.width, source.height);
  const landscape = source.width >= source.height;
  const ladder = RENDITIONS.filter((rendition) => rendition.height <= shortSide);
  const renditions = ladder.length ? ladder : [{ height: shortSide - (shortSide % 2), maxrate: 1000 }];

  const splits = renditions.map((_, index) => `[v${index}]`).join("");
  const scales = renditions.map(({ height }, index) => {
    const size = landscape ? `-2:${height}` : `${height}:-2`;
    return `[v${index}]scale=${size},format=yuv420p[v${index}out]`;
  });
  const storyboard = `[sb]fps=1/${interval},scale=${TILE_WIDTH}:-2,tile=${GRID_COLUMNS}x${GRID_ROWS}[sbout]`;
  const filter = [`[0:v]split=${renditions.length + 1}${splits}[sb]`, ...scales, storyboard].join(";");

  const videoArgs = renditions.flatMap(({ maxrate }, index) => [
    "-map",
    `[v${index}out]`,
    ...videoCodecArgs(encoder, index),
    `-maxrate:v:${index}`,
    `${maxrate}k`,
    `-bufsize:v:${index}`,
    `${maxrate * 2}k`,
  ]);
  const { audioTracks } = source;
  const audioArgs = audioTracks.length
    ? [...audioTracks.flatMap((_, index) => ["-map", `0:a:${index}`]), "-af", "aresample=async=1000", "-c:a", "aac", "-b:a", "128k", "-ac", "2"]
    : [];
  const defaultAudio = Math.max(
    0,
    audioTracks.findIndex((track) => track.isDefault),
  );
  const streamMap = [
    ...renditions.map(
      ({ height }, index) => `v:${index}${audioTracks.length ? `,agroup:${AUDIO_GROUP}` : ""},name:${height}p`,
    ),
    ...audioTracks.map((track, index) =>
      [
        `a:${index}`,
        `agroup:${AUDIO_GROUP}`,
        `name:audio_${index}`,
        ...(track.language ? [`language:${track.language}`] : []),
        `default:${index === defaultAudio ? "yes" : "no"}`,
      ].join(","),
    ),
  ].join(" ");

  return {
    renditions: renditions.map(({ height }) => `${height}p`),
    args: [
      "-v",
      "error",
      "-nostats",
      "-progress",
      "pipe:1",
      "-reconnect",
      "1",
      "-reconnect_on_network_error",
      "1",
      "-reconnect_delay_max",
      "10",
      ...decoderArgs(encoder),
      "-i",
      url,
      "-filter_complex",
      filter,
      ...videoArgs,
      ...audioArgs,
      ...encoderTuningArgs(encoder),
      "-force_key_frames",
      `expr:gte(t,n_forced*${SEGMENT_SECONDS})`,
      "-f",
      "hls",
      "-hls_time",
      String(SEGMENT_SECONDS),
      "-hls_playlist_type",
      "vod",
      "-hls_segment_filename",
      path.join(outputDir, "%v_%03d.ts"),
      "-master_pl_name",
      "master.m3u8",
      "-var_stream_map",
      streamMap,
      path.join(outputDir, "%v.m3u8"),
      "-map",
      "[sbout]",
      "-c:v",
      "png",
      "-f",
      "image2",
      path.join(outputDir, "storyboards", "storyboard_%03d.png"),
    ],
  };
};

export const processVideo = async ({
  sourceKey,
  outputPrefix,
  onProgress,
}: {
  sourceKey: string;
  outputPrefix: string;
  onProgress: (percent: number) => void;
}): Promise<VideoMeta> => {
  const startedAt = Date.now();
  const timings: Record<string, number> = {};
  const timed = async <T>(phase: string, task: () => Promise<T>) => {
    const phaseStartedAt = Date.now();
    try {
      return await task();
    } finally {
      timings[phase] = (Date.now() - phaseStartedAt) / 1000;
    }
  };

  const url = await generateSignedUrl(sourceKey);
  const source = await timed("probe", () => probeVideo(url));
  const interval = getOptimalInterval(source.duration);

  const outputDir = await fs.mkdtemp(path.join(os.tmpdir(), "video-"));
  try {
    await fs.mkdir(path.join(outputDir, "storyboards"));
    const createPoster = () =>
      timed("poster", () =>
        runProcess("ffmpeg", [
          "-v",
          "error",
          "-ss",
          String(source.duration / 2),
          "-i",
          url,
          "-frames:v",
          "1",
          "-vf",
          `scale='min(${POSTER_WIDTH},iw)':-2`,
          "-q:v",
          "3",
          path.join(outputDir, "thumbnail.jpg"),
        ]),
      );

    const storyboardDir = path.join(outputDir, "storyboards");
    const transcode = async (encoder: VideoEncoder) => {
      const { args, renditions } = buildTranscodeArgs(url, outputDir, source, interval, encoder);
      const transcodeStartedAt = Date.now();
      await runProcess("ffmpeg", args, trackTranscodeProgress(source.duration, onProgress));
      console.info("video transcoded", { encoder, renditions, seconds: (Date.now() - transcodeStartedAt) / 1000 });
      return renditions;
    };

    const transcodeWithFallback = () =>
      timed("transcode", async () => {
        const encoder = await detectVideoEncoder();
        return transcode(encoder).catch(async (error: Error) => {
          if (encoder === "cpu") throw error;
          console.warn("NVENC transcode failed, retrying on CPU", { error: error.message.slice(0, 300) });
          for (const entry of await fs.readdir(outputDir)) {
            if (entry !== "thumbnail.jpg") await fs.rm(path.join(outputDir, entry), { recursive: true, force: true });
          }
          await fs.mkdir(storyboardDir);
          return transcode("cpu");
        });
      });

    const [transcoded, poster] = await Promise.allSettled([transcodeWithFallback(), createPoster()]);
    if (transcoded.status === "rejected") throw transcoded.reason;
    if (poster.status === "rejected") throw poster.reason;
    const renditions = transcoded.value;

    await labelAudioRenditions(outputDir, source.audioTracks);
    const captions = await timed("captions", () => extractCaptions(url, outputDir, source.subtitleTracks));

    const frames = (await fs.readdir(storyboardDir)).filter((file) => file.endsWith(".png"));
    frames.sort();
    if (!frames.length) throw new Error("No storyboard sheets were produced");
    const sheets = await timed("storyboard", async () => {
      const converted: string[] = [];
      for (const frame of frames) {
        const sheet = frame.replace(/\.png$/, ".webp");
        await sharp(path.join(storyboardDir, frame)).webp({ quality: 70 }).toFile(path.join(storyboardDir, sheet));
        await fs.rm(path.join(storyboardDir, frame));
        converted.push(sheet);
      }
      return converted;
    });
    const { height: sheetHeight } = await sharp(path.join(storyboardDir, sheets[0]!)).metadata();
    const tileHeight = Math.round(sheetHeight / GRID_ROWS);
    await fs.writeFile(
      path.join(outputDir, "thumbnails.vtt"),
      buildStoryboardVtt(sheets, tileHeight, interval, source.duration),
    );

    await timed("upload", () => uploadDirectory(outputDir, outputPrefix));
    console.info("video processed", { ...timings, total: (Date.now() - startedAt) / 1000 });

    return {
      hlsPrefix: outputPrefix,
      renditions,
      duration: source.duration,
      width: source.width,
      height: source.height,
      storyboard: { interval, columns: GRID_COLUMNS, rows: GRID_ROWS, width: TILE_WIDTH, height: tileHeight },
      captions,
    };
  } finally {
    await fs.rm(outputDir, { recursive: true, force: true });
  }
};
