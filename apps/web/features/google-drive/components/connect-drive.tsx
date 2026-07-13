import GoogleDriveIcon from "@/components/icons/google-drive-icon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RefreshCw } from "lucide-react";
import { useGoogleDriveLogin } from "@/features/google-drive/hooks/use-google-drive-login";

export default function ConnectDrive() {
  const { mutate: startAuth, isLoading } = useGoogleDriveLogin();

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
        disabled={isLoading}
        onClick={() => {
          startAuth();
        }}
      >
        <RefreshCw className={cn(isLoading && "animate-spin")} />
        Connect Google Drive
      </Button>
    </div>
  );
}
