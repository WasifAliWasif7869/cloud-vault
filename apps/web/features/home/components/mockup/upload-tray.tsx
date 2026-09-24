export default function UploadTray() {
  return (
    <div className="bg-surface-4 shadow-popover absolute end-3 bottom-12 hidden w-52 rounded-xl border p-2.5 sm:block">
      <div className="flex items-center justify-between text-[10px]">
        <span className="text-foreground-strong">Uploading 3 files</span>
        <span className="text-muted-foreground tabular-nums">68%</span>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-input/30">
        <div className="h-full w-[68%] rounded-full bg-primary" />
      </div>
      <p className="mt-1.5 text-[9px] text-muted-foreground">
        teaser.mkv · resumes automatically
      </p>
    </div>
  );
}
