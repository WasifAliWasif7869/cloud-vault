import { Button } from "@cloudvault/ui/components/button";
import { ArrowLeftIcon } from "lucide-react";
import NextLink from "next/link";

export default function BackToUsers() {
  return (
    <Button
      variant="ghost"
      size="sm"
      nativeButton={false}
      render={<NextLink href="/users" />}
      className="-ms-2 w-fit text-muted-foreground"
    >
      <ArrowLeftIcon />
      All users
    </Button>
  );
}
