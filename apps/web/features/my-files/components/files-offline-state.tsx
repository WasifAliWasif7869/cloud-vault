import EmptyState from "@/components/shared/empty-state";
import Link from "@/components/shared/link";
import { ROUTES } from "@/lib/routes";
import { buttonVariants } from "@cloudvault/ui/components/button";
import { WifiOff } from "lucide-react";

export default function FilesOfflineState() {
  return (
    <div className="flex grow flex-col items-center justify-center p-4">
      <EmptyState
        icon={<WifiOff />}
        tone="warning"
        title="You're offline"
        description="Your files will load when you're back online. Files you saved for offline use are still available."
      >
        <Link
          href={ROUTES.OFFLINE}
          variant="none"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Open offline files
        </Link>
      </EmptyState>
    </div>
  );
}
