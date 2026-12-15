import { Text } from "react-email";
import { config } from "../../../config/index.js";
import { ActionButton } from "../components/action-button.js";
import { Callout } from "../components/callout.js";
import { DetailRows } from "../components/detail-rows.js";
import { EmailLayout } from "../components/email-layout.js";
import { formatBillingDate, formatStorage } from "../email.utils.js";

type SubscriptionCancelScheduledEmailProps = {
  name: string;
  planName: string;
  endsOn: number | null;
  freeStorageBytes: number;
};

export const SubscriptionCancelScheduledEmail = ({
  name,
  planName,
  endsOn,
  freeStorageBytes,
}: SubscriptionCancelScheduledEmailProps) => {
  return (
    <EmailLayout
      preview={`Your ${planName} plan will not renew`}
      eyebrow="Subscription"
      heading="Your plan will not renew"
    >
      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        Hi {name}, your {planName} plan is set to end. You keep every {planName} feature until then, and you will not be
        charged again.
      </Text>

      <DetailRows
        rows={[
          { label: "Plan", value: planName },
          { label: "Access until", value: formatBillingDate(endsOn) },
          { label: "After that", value: `Free · ${formatStorage(freeStorageBytes)}` },
        ]}
      />

      <Callout tone="warning">
        After that date your account returns to the Free plan and its storage limit. Resubscribe any time before then to
        stay on {planName}.
      </Callout>

      <ActionButton href={`${config.frontendBaseUrl}/settings/billing`}>Keep my subscription</ActionButton>
    </EmailLayout>
  );
};

SubscriptionCancelScheduledEmail.PreviewProps = {
  name: "Wasif",
  planName: "Pro",
  endsOn: 1758000000,
  freeStorageBytes: 3 * 1024 * 1024 * 1024,
} satisfies SubscriptionCancelScheduledEmailProps;

export default SubscriptionCancelScheduledEmail;
