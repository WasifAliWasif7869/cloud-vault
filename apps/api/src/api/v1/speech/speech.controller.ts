import type { Request, Response } from "express";
import { consumeDailyQuota, releaseDailyQuota } from "../../../lib/limits/index.js";
import type { TranscribeSpeechParams } from "./speech.schema.js";
import { transcribeRecording } from "./use-cases/transcribe-recording.js";

export const transcribe = async (req: Request, res: Response) => {
  await consumeDailyQuota(req.user, "dictationsPerDay");
  const started = performance.now();
  const controller = new AbortController();
  res.on("close", () => controller.abort());
  try {
    const { text, provider } = await transcribeRecording(req.body as TranscribeSpeechParams, controller.signal);
    return res.ok({
      message: "Recording transcribed successfully",
      text,
      provider,
      tookMs: Math.round(performance.now() - started),
    });
  } catch (error) {
    await releaseDailyQuota(req.user._id, "dictationsPerDay");
    if (controller.signal.aborted) return;
    throw error;
  }
};
