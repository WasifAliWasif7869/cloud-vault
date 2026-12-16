import { Button } from "@cloudvault/ui/components/button";
import { ArrowLeftIcon } from "lucide-react";
import NextLink from "next/link";

export default function BackToQueues() {
  return (
    <Button
      variant="ghost"
      size="sm"
      nativeButton={false}
      render={<NextLink href="/queues" />}
      className="-ms-2 w-fit text-muted-foreground"
    >
      <ArrowLeftIcon />
      All queues
    </Button>
  );
}
