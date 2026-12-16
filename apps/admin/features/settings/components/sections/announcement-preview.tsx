"use client";

import type { AppSettings } from "@cloudvault/settings";
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon } from "lucide-react";
import { useWatch } from "react-hook-form";
import { useFormContext } from "@/components/shared/form";

const TONE_ICON = {
  info: InfoIcon,
  success: CircleCheckIcon,
  warning: TriangleAlertIcon,
} as const;

export default function AnnouncementPreview() {
  const { control } = useFormContext<AppSettings["announcement"]>();
  const [enabled, tone, message] = useWatch({
    control,
    name: ["enabled", "tone", "message"],
  });
  const Icon = TONE_ICON[tone ?? "info"];

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-muted-foreground">
        Preview{!enabled && " (hidden until you turn the banner on)"}
      </span>
      <div
        data-tone={tone}
        data-hidden={!enabled || undefined}
        className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm data-hidden:opacity-50 data-[tone=info]:border-info/30 data-[tone=info]:bg-info-muted data-[tone=info]:text-info-text data-[tone=success]:border-success/30 data-[tone=success]:bg-success-muted data-[tone=success]:text-success-text data-[tone=warning]:border-warning/30 data-[tone=warning]:bg-warning-muted data-[tone=warning]:text-warning-text"
      >
        <Icon className="size-4 shrink-0" />
        <span className="text-pretty">
          {message?.trim() || "Write a message to see it here."}
        </span>
      </div>
    </div>
  );
}
