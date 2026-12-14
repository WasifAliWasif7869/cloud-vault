import { post } from "@/lib/axios";

interface TranscriptionResponse extends BaseApiResponse {
  text: string;
}

export const DICTATION_MAX_MS = 5 * 60 * 1000;
export const DICTATION_LEVEL_SAMPLE_MS = 100;
export const DICTATION_SPEECH_LEVEL = 0.01;
export const DICTATION_MIN_SPEECH_MS = 300;
export const DICTATION_BAR_COUNT = 20;
export const DICTATION_BAR_STEP_MS = 60;

const QUIET_LEVEL = Math.log10(0.002);
const LOUD_LEVEL = Math.log10(0.3);

export const rootMeanSquare = (samples: Float32Array) =>
  Math.sqrt(
    samples.reduce((sum, value) => sum + value * value, 0) / samples.length,
  );

export const voiceLevel = (rms: number) =>
  Math.min(
    1,
    Math.max(
      0,
      (Math.log10(rms || 1e-6) - QUIET_LEVEL) / (LOUD_LEVEL - QUIET_LEVEL),
    ),
  );

const RECORDING_TYPES = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/mp4",
  "audio/ogg;codecs=opus",
];

export const recordingType = () =>
  RECORDING_TYPES.find((type) => MediaRecorder.isTypeSupported(type));

const recordingExtension = (type: string) => {
  if (type.includes("mp4")) return "mp4";
  if (type.includes("ogg")) return "ogg";
  return "webm";
};

export const transcribeRecording = async (recording: Blob) => {
  const form = new FormData();
  form.append(
    "audio",
    recording,
    `dictation.${recordingExtension(recording.type)}`,
  );
  return (await post<TranscriptionResponse>("/speech/transcriptions", form))
    .data.text;
};
