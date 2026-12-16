import { Button } from "@cloudvault/ui/components/button";
import { ArrowLeftIcon, WrenchIcon } from "lucide-react";
import { getErrorMessage } from "@/lib/errors";
import { WEB_APP_HOME_URL } from "@/lib/constants";
import GateCard from "./gate-card";
import GateLayout from "./gate-layout";

export default function MaintenanceScreen({ error }: { error: unknown }) {
  return (
    <GateLayout>
      <GateCard
        icon={<WrenchIcon />}
        tone="warning"
        title="CloudVault is in maintenance"
        description={getErrorMessage(error)}
      >
        <p className="text-xs text-muted-foreground">
          Only administrators can sign in right now. If you are one, ask
          another admin to check your role.
        </p>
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
