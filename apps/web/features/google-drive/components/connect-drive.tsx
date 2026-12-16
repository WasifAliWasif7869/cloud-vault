import GoogleDriveIcon from "@/components/icons/google-drive-icon";
import { Button } from "@cloudvault/ui/components/button";
import { RefreshCw } from "lucide-react";
import { useGoogleDriveLogin } from "@/features/google-drive/hooks/use-google-drive-login";
import { useFeatureFlags } from "@/hooks/use-public-settings";
import DriveUnavailable from "./drive-unavailable";

export default function ConnectDrive() {
  const { mutate: startAuth, isPending, isError } = useGoogleDriveLogin();
  const { googleDrive } = useFeatureFlags();

  if (!googleDrive) return <DriveUnavailable />;

  return (
    <div className="section-container items-center justify-center gap-2">
      <div className="bg-primary/40 p-3 rounded-lg">
        <GoogleDriveIcon className="size-15" />
      </div>
      <span className="text font-semibold">Connect Google Drive</span>
      <span className="text-muted-foreground text-center">
        Sign in to Google Drive to browse and manage <br /> your Drive files
        alongside local files.
      </span>
      <Button
        className="font-medium"
        disabled={isPending}
        aria-busy={isPending || undefined}
        onClick={() => {
          startAuth();
        }}
      >
        <RefreshCw
          data-spinning={isPending || undefined}
          className="data-spinning:animate-spin"
        />
        {isError ? "Try again" : "Connect Google Drive"}
      </Button>
    </div>
  );
}
