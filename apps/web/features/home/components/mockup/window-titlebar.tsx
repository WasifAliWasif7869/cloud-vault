import {
  ChevronLeft,
  ChevronRight,
  Minus,
  Search,
  Square,
  X,
} from "lucide-react";

export default function WindowTitleBar() {
  return (
    <div className="glass flex h-9 shrink-0 items-center gap-2 border-b-2 px-2.5">
      <ChevronLeft className="size-3.5 text-muted-foreground" />
      <ChevronRight className="size-3.5 text-muted-foreground" />
      <div className="flex items-center gap-1 text-[11px] text-foreground-strong">
        <span>My Files</span>
        <ChevronRight className="size-3 text-muted-foreground" />
        <span className="text-muted-foreground">Design</span>
      </div>
      <div className="ms-auto hidden h-5 w-40 items-center gap-1.5 rounded-md bg-input/30 px-2 text-[10px] text-muted-foreground sm:flex">
        <Search className="size-3" />
        Search everything
      </div>
      <div className="flex items-center gap-2.5 ps-2 text-muted-foreground">
        <Minus className="size-3" />
        <Square className="size-2.5" />
        <X className="size-3" />
      </div>
    </div>
  );
}
