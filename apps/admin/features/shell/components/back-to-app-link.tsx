import { Button } from "@cloudvault/ui/components/button";
import { ArrowLeftIcon } from "lucide-react";
import { WEB_APP_HOME_URL } from "@/lib/constants";

export default function BackToAppLink() {
  return (
    <Button
      variant="ghost"
      size="sm"
      nativeButton={false}
      render={<a href={WEB_APP_HOME_URL} />}
    >
      <ArrowLeftIcon />
      Back to CloudVault
    </Button>
  );
}
