import GoogleDriveIcon from "@/components/icons/google-drive-icon";

export default function DriveUnavailable() {
  return (
    <div className="section-container items-center justify-center gap-2">
      <div className="rounded-lg bg-muted p-3">
        <GoogleDriveIcon className="size-15 opacity-60" />
      </div>
      <span className="text font-semibold">Google Drive is turned off</span>
      <span className="text-center text-muted-foreground">
        Connecting Google Drive isn&apos;t available right now. Your CloudVault
        files are still in My Files.
      </span>
    </div>
  );
}
