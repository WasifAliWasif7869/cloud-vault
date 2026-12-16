"use client";

import EmptyState from "@/components/shared/empty-state";
import { Button } from "@cloudvault/ui/components/button";
import { TriangleAlertIcon } from "lucide-react";
import { useChatMessages } from "../../hooks/use-chat-messages";

export default function ThreadError() {
  const { refetch, isFetching } = useChatMessages();

  return (
    <div className="flex grow items-center justify-center px-4">
      <EmptyState
        icon={<TriangleAlertIcon />}
        tone="destructive"
        title="This chat couldn't be loaded"
        description="It may have been deleted, or the server is unreachable."
        className="max-w-md py-10"
      >
        <Button
          size="sm"
          variant="outline"
          className="mt-3"
          disabled={isFetching}
          onClick={() => refetch()}
        >
          Try again
        </Button>
      </EmptyState>
    </div>
  );
}
