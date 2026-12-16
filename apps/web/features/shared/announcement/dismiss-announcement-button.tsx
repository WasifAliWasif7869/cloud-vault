"use client";

import { Button } from "@cloudvault/ui/components/button";
import { useAnnouncementDismissals } from "@/stores/use-announcement-dismissals";
import { XIcon } from "lucide-react";

export default function DismissAnnouncementButton({
  announcementKey,
}: {
  announcementKey: string;
}) {
  const dismiss = useAnnouncementDismissals((state) => state.dismiss);

  return (
    <Button
      type="button"
      size="icon-xs"
      variant="ghost"
      aria-label="Dismiss announcement"
      className="shrink-0 text-current hover:bg-current/10 hover:text-current"
      onClick={() => dismiss(announcementKey)}
    >
      <XIcon />
    </Button>
  );
}
