import { config } from "../config/index.js";
import { logger } from "../lib/logger.js";
import { AppError } from "./app-error.js";

export type SpeechAudio = { data: Buffer; mimeType: string; name: string };

type SpeechProvider = { id: string; transcribe: (audio: SpeechAudio, signal: AbortSignal) => Promise<string> };

type GroqResponse = { text?: string; error?: { message?: string } };
type CloudflareResponse = { result?: { text?: string }; errors?: { message?: string }[] };

const GROQ_TRANSCRIPTIONS_URL = "https://api.groq.com/openai/v1/audio/transcriptions";

const createGroqSpeech = ({ apiKey, model }: { apiKey: string; model: string }): SpeechProvider => ({
  id: "groq",
  transcribe: async ({ data, mimeType, name }, signal) => {
    const form = new FormData();
    form.append("file", new Blob([new Uint8Array(data)], { type: mimeType }), name);
    form.append("model", model);
    form.append("temperature", "0");
    const response = await fetch(GROQ_TRANSCRIPTIONS_URL, {
      method: "POST",
      headers: { authorization: `Bearer ${apiKey}` },
      body: form,
      signal,
    });
    const body = (await response.json().catch(() => null)) as GroqResponse | null;
    if (!response.ok || typeof body?.text !== "string") {
      throw new Error(`Groq transcription failed: ${body?.error?.message ?? `status ${response.status}`}`);
    }
    return body.text;
  },
});

const createCloudflareSpeech = ({
  accountId,
  apiToken,
  model,
}: {
  accountId: string;
  apiToken: string;
  model: string;
}): SpeechProvider => ({
  id: "cloudflare",
  transcribe: async ({ data }, signal) => {
    const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`, {
      method: "POST",
      headers: { authorization: `Bearer ${apiToken}`, "content-type": "application/json" },
      body: JSON.stringify({ audio: data.toString("base64"), vad_filter: true }),
      signal,
    });
    const body = (await response.json().catch(() => null)) as CloudflareResponse | null;
    const text = body?.result?.text;
    if (!response.ok || typeof text !== "string") {
      const reason = body?.errors?.map((error) => error.message).join("; ") || `status ${response.status}`;
      throw new Error(`Cloudflare transcription failed: ${reason}`);
    }
    return text;
  },
});

const { groq, cloudflare } = config.ai.speech;

const SPEECH_PROVIDERS: SpeechProvider[] = [
  ...(groq ? [createGroqSpeech(groq)] : []),
  ...(cloudflare ? [createCloudflareSpeech(cloudflare)] : []),
];

export const transcribeSpeech = async (audio: SpeechAudio, signal: AbortSignal) => {
  if (!SPEECH_PROVIDERS.length) throw AppError.internal("Dictation isn't configured");
  for (const provider of SPEECH_PROVIDERS) {
    try {
      return { text: (await provider.transcribe(audio, signal)).trim(), provider: provider.id };
    } catch (error) {
      signal.throwIfAborted();
      logger.warn({ err: error, provider: provider.id }, "Speech provider failed");
    }
  }
  throw AppError.internal("Couldn't transcribe that recording. Try again.");
};
