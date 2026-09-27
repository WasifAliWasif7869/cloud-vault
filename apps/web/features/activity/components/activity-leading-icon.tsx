import IconChip from "@/components/shared/icon-chip";
import { DocumentIcon } from "@/features/shared/common/documents/components";
import type { ActivityItem } from "../hooks/use-get-activity";
import {
  getActionMeta,
  isDocumentTarget,
  toIconDocument,
} from "../lib/activity";

export default function ActivityLeadingIcon({
  activity,
}: {
  activity: ActivityItem;
}) {
  const { icon: Icon, tone } = getActionMeta(activity.action);

  if (!isDocumentTarget(activity) || !activity.target) {
    return (
      <IconChip tone={tone} aria-hidden>
        <Icon />
      </IconChip>
    );
  }

  return (
    <div aria-hidden className="relative size-9 shrink-0">
      <DocumentIcon
        document={toIconDocument(activity.target)}
        className="size-9"
      />
      <IconChip
        tone={tone}
        className="absolute -right-1 -bottom-1 size-4.5 rounded-full ring-2 ring-card [&>svg]:size-2.5"
      >
        <Icon />
      </IconChip>
    </div>
  );
}
