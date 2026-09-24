"use client";

import axios from "axios";
import { TriangleAlertIcon } from "lucide-react";

const FALLBACK_MESSAGE = "Something went wrong. Please try again.";

export default function AuthFormError({ error }: { error: Error | null }) {
  if (!error) return null;

  const message = axios.isAxiosError<BaseApiResponse>(error)
    ? (error.response?.data.message ?? FALLBACK_MESSAGE)
    : FALLBACK_MESSAGE;

  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive-text motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-1"
    >
      <TriangleAlertIcon className="mt-0.5 size-4 shrink-0" />
      <span className="text-pretty">{message}</span>
    </div>
  );
}
