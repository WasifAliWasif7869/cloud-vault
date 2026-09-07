import { type ChildProcessWithoutNullStreams, spawn } from "node:child_process";
import { config } from "./config.ts";

export interface IngestPorts {
  rtpPort: number;
  rtcpPort: number;
}

/**
 * Video and audio are captured by two separate processes on purpose. With both
 * inputs in one process FFmpeg reads them in timestamp order, and PulseAudio's
 * lagging capture timestamps stall the video pipeline: measured at 1397ms of
 * key-to-pixel latency with one process versus 65ms with two.
 */
export class Capture {
  display: string;
  sink: string;
  video: IngestPorts;
  audio: IngestPorts;
  label: string;
  processes: ChildProcessWithoutNullStreams[];

  constructor({
    display,
    sink,
    video,
    audio,
    label,
  }: {
    display: string;
    sink: string;
    video: IngestPorts;
    audio: IngestPorts;
    label: string;
  }) {
    this.display = display;
    this.sink = sink;
    this.video = video;
    this.audio = audio;
    this.label = label;
    this.processes = [];
  }

  #spawn(kind: string, args: string[]) {
    const child = spawn("ffmpeg", args);
    child.stderr.on("data", (chunk: Buffer) => {
      const message = String(chunk).trim();
      if (message) console.warn(`ffmpeg:${kind}`, { session: this.label, message });
    });
    child.on("exit", (code, signal) => {
      if (signal === "SIGTERM" || signal === "SIGKILL") return;
      console.error(`ffmpeg:${kind} exited`, { session: this.label, code });
    });
    this.processes.push(child);
  }

  start() {
    this.#spawn("video", [
      "-hide_banner",
      "-loglevel",
      "warning",
      "-thread_queue_size",
      "64",
      "-f",
      "x11grab",
      // The remote cursor is not drawn: the client renders its own, which has
      // no round-trip lag and can take the shape the page asks for.
      "-draw_mouse",
      "0",
      "-framerate",
      String(config.screen.framerate),
      "-video_size",
      `${config.screen.width}x${config.screen.height}`,
      "-i",
      `${this.display}.0`,
      "-c:v",
      "libx264",
      "-preset",
      "ultrafast",
      "-tune",
      "zerolatency",
      "-profile:v",
      "baseline",
      "-pix_fmt",
      "yuv420p",
      "-b:v",
      config.media.videoBitrate,
      "-maxrate",
      config.media.videoBitrate,
      "-bufsize",
      "1M",
      // Long GOP: mediasoup requests a keyframe when a viewer needs one, so
      // spending bitrate on one per second only adds spikes.
      "-g",
      "120",
      "-keyint_min",
      "120",
      // SPS/PPS in-band with every IDR so a client joining mid-stream decodes.
      "-x264-params",
      "repeat-headers=1",
      "-muxdelay",
      "0",
      "-muxpreload",
      "0",
      "-max_delay",
      "0",
      "-flush_packets",
      "1",
      "-f",
      "rtp",
      "-payload_type",
      String(config.media.videoPayloadType),
      "-ssrc",
      String(config.media.videoSsrc),
      `rtp://127.0.0.1:${this.video.rtpPort}?rtcpport=${this.video.rtcpPort}`,
    ]);

    if (!config.media.audioEnabled) return;

    this.#spawn("audio", [
      "-hide_banner",
      "-loglevel",
      "warning",
      "-thread_queue_size",
      "64",
      "-f",
      "pulse",
      // 20ms fragments, one Opus frame: capture granularity stops feeding
      // jitter into the receiver's buffer.
      "-fragment_size",
      "3840",
      "-i",
      `${this.sink}.monitor`,
      "-c:a",
      "libopus",
      "-b:a",
      config.media.audioBitrate,
      "-ar",
      "48000",
      "-ac",
      "2",
      "-af",
      "aresample=async=1",
      "-application",
      "lowdelay",
      "-frame_duration",
      "20",
      "-muxdelay",
      "0",
      "-muxpreload",
      "0",
      "-max_delay",
      "0",
      "-flush_packets",
      "1",
      "-f",
      "rtp",
      "-payload_type",
      String(config.media.audioPayloadType),
      "-ssrc",
      String(config.media.audioSsrc),
      `rtp://127.0.0.1:${this.audio.rtpPort}?rtcpport=${this.audio.rtcpPort}`,
    ]);
  }

  stop() {
    for (const child of this.processes) child.kill("SIGTERM");
    this.processes = [];
  }
}
