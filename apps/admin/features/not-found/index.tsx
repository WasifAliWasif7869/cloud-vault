import { Button } from "@cloudvault/ui/components/button";
import { CompassIcon } from "lucide-react";
import NextLink from "next/link";
import EmptyState from "@/components/shared/empty-state";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <EmptyState
        icon={<CompassIcon />}
        title="This page doesn't exist"
        description="Check the address, or head back to the overview."
      >
        <Button
          variant="outline"
          nativeButton={false}
          render={<NextLink href="/" />}
          className="mt-2"
        >
          Go to overview
        </Button>
      </EmptyState>
    </div>
  );
}
