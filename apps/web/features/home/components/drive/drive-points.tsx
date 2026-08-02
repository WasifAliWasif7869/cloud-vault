import IconChip from "@/components/shared/icon-chip";
import { DRIVE_POINTS } from "../../lib/drive";

export default function DrivePoints() {
  return (
    <ul className="reveal flex flex-col gap-6">
      {DRIVE_POINTS.map((point) => (
        <li key={point.title} className="flex gap-4">
          <IconChip tone={point.tone}>
            <point.icon />
          </IconChip>
          <div className="flex flex-col gap-1">
            <h3 className="text-base text-foreground-strong">{point.title}</h3>
            <p className="text-sm/relaxed text-pretty text-muted-foreground">
              {point.body}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
