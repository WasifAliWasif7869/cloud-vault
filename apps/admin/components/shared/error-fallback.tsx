"use client";

import { Button } from "@cloudvault/ui/components/button";
import { getErrorMessage } from "@/lib/errors";
import { RotateCcw, TriangleAlertIcon } from "lucide-react";
import type { ReactNode } from "react";

export default function ErrorFallback({
  error,
  action,
  onRetry,
}: {
  error: unknown;
  action?: ReactNode;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <div
        role="alert"
        className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive-text motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-1"
      >
        <TriangleAlertIcon className="mt-0.5 size-4 shrink-0" />
        <span className="text-pretty">{getErrorMessage(error)}</span>
      </div>
      {(action || onRetry) && (
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {action}
          {onRetry && (
            <Button variant="brand" type="button" onClick={onRetry}>
              <RotateCcw />
              Try again
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
