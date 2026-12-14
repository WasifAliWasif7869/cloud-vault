"use client";

import {
  DICTATION_LEVEL_SAMPLE_MS,
  DICTATION_MAX_MS,
  DICTATION_MIN_SPEECH_MS,
  DICTATION_SPEECH_LEVEL,
  recordingType,
  rootMeanSquare,
  transcribeRecording,
} from "@/lib/dictation";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

interface DictationSession {
  recorder: MediaRecorder;
  stream: MediaStream;
  context: AudioContext;
  levelTimer: number;
  limitTimer: number;
  cancelled: boolean;
}

const NO_SPEECH_MESSAGE = "No speech detected. Try again closer to the mic.";

const microphoneError = (error: unknown) =>
  error instanceof DOMException && error.name === "NotAllowedError"
    ? "Allow microphone access to dictate."
    : "Couldn't access a microphone.";

const endSession = (session: DictationSession) => {
  window.clearInterval(session.levelTimer);
  window.clearTimeout(session.limitTimer);
  session.stream.getTracks().forEach((track) => track.stop());
  void session.context.close();
};

export const useDictation = (onTranscript: (text: string) => void) => {
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const session = useRef<DictationSession | null>(null);
  const transcription = useMutation({
    mutationFn: transcribeRecording,
    onSuccess: (text) => {
      if (text) onTranscript(text);
      else toast.info(NO_SPEECH_MESSAGE);
    },
    onError: (error) =>
      toast.error(
        error instanceof Error
          ? error.message
          : "Couldn't transcribe that recording.",
      ),
  });

  useEffect(
    () => () => {
      const current = session.current;
      if (!current) return;
      current.cancelled = true;
      current.recorder.stop();
      endSession(current);
    },
    [],
  );

  const start = async () => {
    if (session.current || transcription.isPending) return;
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
    } catch (error) {
      toast.error(microphoneError(error));
      return;
    }

    const recorder = new MediaRecorder(stream, {
      mimeType: recordingType(),
      audioBitsPerSecond: 32_000,
    });
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    context.createMediaStreamSource(stream).connect(analyser);
    const samples = new Float32Array(analyser.fftSize);
    const chunks: Blob[] = [];
    let speechMs = 0;

    const current: DictationSession = {
      recorder,
      stream,
      context,
      cancelled: false,
      levelTimer: window.setInterval(() => {
        analyser.getFloatTimeDomainData(samples);
        if (rootMeanSquare(samples) > DICTATION_SPEECH_LEVEL) {
          speechMs += DICTATION_LEVEL_SAMPLE_MS;
        }
      }, DICTATION_LEVEL_SAMPLE_MS),
      limitTimer: window.setTimeout(() => recorder.stop(), DICTATION_MAX_MS),
    };

    recorder.ondataavailable = (event) => chunks.push(event.data);
    recorder.onstop = () => {
      endSession(current);
      session.current = null;
      if (current.cancelled) return;
      setAnalyser(null);
      if (speechMs < DICTATION_MIN_SPEECH_MS) {
        toast.info(NO_SPEECH_MESSAGE);
        return;
      }
      transcription.mutate(new Blob(chunks, { type: recorder.mimeType }));
    };

    session.current = current;
    recorder.start();
    setAnalyser(analyser);
  };

  const stop = () => {
    if (session.current?.recorder.state === "recording") {
      session.current.recorder.stop();
    }
  };

  return {
    recording: analyser !== null,
    analyser,
    transcribing: transcription.isPending,
    start,
    stop,
  };
};
