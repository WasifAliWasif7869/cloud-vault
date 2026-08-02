import Logo from "@/components/icons/logo";
import { Volume2, Wifi } from "lucide-react";

export default function WindowTaskbar() {
  return (
    <div className="glass flex h-8 shrink-0 items-center gap-2 border-t-2 px-2.5">
      <Logo className="size-4" />
      <div className="size-5 rounded-md bg-primary/25" />
      <div className="size-5 rounded-md bg-white/8" />
      <div className="ms-auto flex items-center gap-2 text-muted-foreground">
        <Wifi className="size-3" />
        <Volume2 className="size-3" />
        <span className="text-[10px] tabular-nums">9:41</span>
      </div>
    </div>
  );
}
