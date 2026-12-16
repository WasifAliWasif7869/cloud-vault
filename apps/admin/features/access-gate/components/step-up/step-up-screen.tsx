"use client";

import { Button } from "@cloudvault/ui/components/button";
import { ArrowLeftIcon, ShieldCheckIcon } from "lucide-react";
import { useState } from "react";
import { useAdminSession } from "@/hooks/use-admin-session";
import { ADMIN_OTP_LENGTH, WEB_APP_HOME_URL } from "@/lib/constants";
import GateCard from "../gate-card";
import GateLayout from "../gate-layout";
import SendCodeButton from "./send-code-button";
import VerifyCodeForm from "./verify-code-form";

export default function StepUpScreen() {
  const { data } = useAdminSession();
  const [codeSent, setCodeSent] = useState(false);
  const email = <span className="text-foreground">{data?.user.email}</span>;

  return (
    <GateLayout>
      <GateCard
        icon={<ShieldCheckIcon />}
        title="Confirm it's you"
        description={
          codeSent ? (
            <>
              Enter the {ADMIN_OTP_LENGTH}-digit code we sent to {email}. It
              expires in 5 minutes.
            </>
          ) : (
            <>
              The admin portal asks for a one-time code each session. We&apos;ll
              email it to {email}.
            </>
          )
        }
      >
        {codeSent ? (
          <VerifyCodeForm />
        ) : (
          <SendCodeButton onSent={() => setCodeSent(true)} />
        )}
      </GateCard>
      <Button
        variant="link"
        size="sm"
        nativeButton={false}
        render={<a href={WEB_APP_HOME_URL} />}
        className="mx-auto mt-4 flex w-fit text-muted-foreground"
      >
        <ArrowLeftIcon />
        Back to CloudVault
      </Button>
    </GateLayout>
  );
}
