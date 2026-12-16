"use client";

import { CircleCheckIcon, InfoIcon, TriangleAlertIcon } from "lucide-react";
import { useWatch } from "react-hook-form";
import { useFormContext } from "@/components/shared/form";
import IconChip from "@/components/shared/icon-chip";
import { AUDIENCE_LABEL } from "../lib/broadcasts";
import type { BroadcastFormValues } from "../schemas/broadcast.schema";

const TONE = {
  info: { icon: InfoIcon, chip: "info" },
  success: { icon: CircleCheckIcon, chip: "success" },
  warning: { icon: TriangleAlertIcon, chip: "warning" },
} as const;

export default function BroadcastPreview() {
  const { control } = useFormContext<BroadcastFormValues>();
  const [title, message, tone, audience] = useWatch({
    control,
    name: ["title", "message", "tone", "audience"],
  });
  const { icon: Icon, chip } = TONE[tone ?? "info"];

  return (
    <aside className="flex flex-col gap-2">
      <span className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
        Preview
      </span>
      <div className="flex items-start gap-3 rounded-xl border border-border bg-popover p-3 shadow-sm">
        <IconChip tone={chip} size="sm">
          <Icon />
        </IconChip>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-sm font-medium text-foreground-strong">
            {title?.trim() || "Your title"}
          </span>
          <span className="text-xs text-pretty whitespace-pre-line text-muted-foreground">
            {message?.trim() || "Your message shows up here."}
          </span>
          <span className="pt-1 text-[0.6875rem] text-muted-foreground/80">
            CloudVault · just now
          </span>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        Goes to {AUDIENCE_LABEL[audience ?? "all"].toLowerCase()}{" "}
        as an in-app
        notification. Email follows each person&apos;s Announcements setting.
      </p>
    </aside>
  );
}
