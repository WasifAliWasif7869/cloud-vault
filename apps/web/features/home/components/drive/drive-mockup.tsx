import { Search } from "lucide-react";
import { MOCKUP_DRIVE_ROWS } from "../../lib/mockup";
import SurfaceCard from "../surface-card";
import DriveRow from "./drive-row";

export default function DriveMockup() {
  return (
    <SurfaceCard tone="elevated" padding="none" className="reveal overflow-hidden">
      <div className="flex items-center gap-2 border-b-2 px-4 py-3">
        <Search className="size-3.5 text-muted-foreground" />
        <span className="text-xs text-muted-foreground">All sources</span>
        <span className="ms-auto flex items-center gap-1.5 text-[10px] text-success-text">
          <span className="size-1.5 rounded-full bg-success" />
          Drive connected
        </span>
      </div>
      <div className="flex flex-col p-2">
        {MOCKUP_DRIVE_ROWS.map((row) => (
          <DriveRow key={row.name} row={row} />
        ))}
      </div>
    </SurfaceCard>
  );
}
