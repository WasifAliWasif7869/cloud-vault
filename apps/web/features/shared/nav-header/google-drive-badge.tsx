export default function GoogleDriveBadge() {
  const isConnected = false;
  return (
    <div
      className="group flex gap-1 ml-1 items-center data-active:text-success data-active:bg-success-background data-active:ring-success-lighter data-active:ring-1 py-0.5 px-2 rounded-md max-h-fit"
      data-active={isConnected}
    >
      <span className="size-1.5 rounded-full bg-muted-background-hover group-data-active:bg-current" />
      <span className="text-xs">
        {isConnected ? "Drive connected" : "Drive disconnected"}
      </span>
    </div>
  );
}
