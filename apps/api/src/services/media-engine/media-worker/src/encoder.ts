import { spawn } from "node:child_process";
import { config } from "./config.ts";

export type VideoEncoder = "nvenc" | "cpu";

const canEncodeWithNvenc = () =>
  new Promise<boolean>((resolve) => {
    const child = spawn("ffmpeg", [
      "-hide_banner",
      "-v",
      "error",
      "-f",
      "lavfi",
      "-i",
      "color=black:s=256x256:d=0.2",
      "-c:v",
      "h264_nvenc",
      "-f",
      "null",
      "-",
    ]);
    child.on("error", () => resolve(false));
    child.on("close", (code) => resolve(code === 0));
  });

let detected: Promise<VideoEncoder> | null = null;

export const detectVideoEncoder = () => {
  detected ??= (async () => {
    if (config.videoEncoder === "cpu") return "cpu";
    const nvenc = await canEncodeWithNvenc();
    if (config.videoEncoder === "nvenc" && !nvenc) {
      console.warn("MEDIA_VIDEO_ENCODER=nvenc but NVENC is unavailable; falling back to CPU encoding");
    }
    return nvenc ? "nvenc" : "cpu";
  })();
  return detected;
};

export const decoderArgs = (encoder: VideoEncoder) => (encoder === "nvenc" ? ["-hwaccel", "cuda"] : []);

export const videoCodecArgs = (encoder: VideoEncoder, index: number) => [
  `-c:v:${index}`,
  encoder === "nvenc" ? "h264_nvenc" : "libx264",
];

export const encoderTuningArgs = (encoder: VideoEncoder) =>
  encoder === "nvenc"
    ? ["-preset", "p4", "-tune", "hq", "-rc", "vbr", "-cq", "23", "-b:v", "0", "-forced-idr", "1", "-no-scenecut", "1"]
    : ["-preset", "veryfast", "-crf", "22", "-sc_threshold", "0"];
