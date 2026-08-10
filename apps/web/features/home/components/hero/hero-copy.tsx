import { Badge } from "@/components/ui/badge";
import { PLANS } from "@/lib/plans";
import { formatBytes } from "@/lib/format";
import HeroActions from "./hero-actions";

export default function HeroCopy() {
  return (
    <div className="flex flex-col items-center gap-6 text-center motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-4 motion-safe:duration-700 motion-safe:fill-mode-both">
      <Badge variant="info">Now with Google Drive</Badge>

      <h1 className="max-w-3xl text-4xl/tight sm:text-5xl/tight lg:text-6xl/tight">
        Bring your Cloud and Uploads into one calm workspace.
      </h1>

      <p className="max-w-2xl text-base/relaxed text-pretty text-muted-foreground sm:text-lg/relaxed">
        CloudVault keeps your own storage and your Google Drive in a single
        quiet place — real previews, resumable uploads, and nothing you
        didn&apos;t ask for.
      </p>

      <HeroActions />

      <p className="text-xs text-muted-foreground">
        Free forever plan · {formatBytes(PLANS.FREE.totalStorageBytes, 0)}{" "}
        included · No card required.
      </p>
    </div>
  );
}
