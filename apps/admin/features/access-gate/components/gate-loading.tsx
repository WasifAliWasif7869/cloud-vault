import Loader from "@/components/shared/loader";

export default function GateLoading() {
  return (
    <div
      aria-label="Loading admin portal"
      className="flex min-h-screen items-center justify-center bg-surface-1"
    >
      <Loader size="lg" className="grow-0 text-muted-foreground" />
    </div>
  );
}
