import { Button } from "@cloudvault/ui/components/button";
import { LogInIcon } from "lucide-react";
import { WEB_APP_SIGN_IN_URL } from "@/lib/constants";
import GateCard from "./gate-card";
import GateLayout from "./gate-layout";

export default function SignInRequired() {
  return (
    <GateLayout>
      <GateCard
        icon={<LogInIcon />}
        title="Sign in to CloudVault first"
        description="The admin portal uses your CloudVault account. Sign in with an administrator account, then come back here."
      >
        <Button
          variant="brand"
          size="lg"
          nativeButton={false}
          render={<a href={WEB_APP_SIGN_IN_URL} />}
        >
          <LogInIcon />
          Sign in
        </Button>
      </GateCard>
    </GateLayout>
  );
}
