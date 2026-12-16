import { Button } from "@cloudvault/ui/components/button";
import { ArrowLeftIcon, ShieldXIcon } from "lucide-react";
import { WEB_APP_HOME_URL } from "@/lib/constants";
import GateCard from "./gate-card";
import GateLayout from "./gate-layout";

export default function AccessDenied() {
  return (
    <GateLayout>
      <GateCard
        icon={<ShieldXIcon />}
        tone="destructive"
        title="You don't have access to the admin portal"
        description="Your account isn't an administrator. If you think this is a mistake, ask another admin to give you access."
      >
        <Button
          variant="outline"
          size="lg"
          nativeButton={false}
          render={<a href={WEB_APP_HOME_URL} />}
        >
          <ArrowLeftIcon />
          Back to CloudVault
        </Button>
      </GateCard>
    </GateLayout>
  );
}
