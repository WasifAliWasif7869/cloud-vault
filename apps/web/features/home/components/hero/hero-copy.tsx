import { Badge } from "@cloudvault/ui/components/badge";
import { formatBytes } from "@cloudvault/settings";
import { getPlan } from "@/lib/plans";
import { getPublicSettings } from "@/lib/public-settings";
import HeroActions from "./hero-actions";

export default async function HeroCopy() {
  const settings = await getPublicSettings();
  const free = getPlan(settings, "free");
  const { googleDrive } = settings.features;

  return (
    <div className="flex flex-col items-center gap-6 text-center motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-4 motion-safe:duration-700 motion-safe:fill-mode-both">
      {googleDrive && <Badge variant="info">Now with Google Drive</Badge>}

      <h1 className="max-w-3xl text-4xl/tight sm:text-5xl/tight lg:text-6xl/tight">
        Bring your Cloud and Uploads into one calm workspace.
      </h1>

      <p className="max-w-2xl text-base/relaxed text-pretty text-muted-foreground sm:text-lg/relaxed">
        {googleDrive
          ? "CloudVault keeps your own storage and your Google Drive in a single quiet place — real previews, resumable uploads, and nothing you didn't ask for."
          : "CloudVault keeps your files in a single quiet place — real previews, resumable uploads, and nothing you didn't ask for."}
      </p>

      <HeroActions />

      {free && (
        <p className="text-xs text-muted-foreground">
          Free forever plan · {formatBytes(free.limits.storageBytes)} included ·
          No card required.
        </p>
      )}
    </div>
  );
}
