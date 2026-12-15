import { transcribeSpeech } from "../../../../lib/speech-to-text.js";
import type { TranscribeSpeechParams } from "../speech.schema.js";

export const transcribeRecording = ({ audio }: TranscribeSpeechParams, signal: AbortSignal) =>
  transcribeSpeech({ data: audio.data, mimeType: audio.mimetype, name: audio.name }, signal);
