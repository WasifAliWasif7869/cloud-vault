import { Text } from "react-email";
import { config } from "../../../config/index.js";
import { ActionButton } from "../components/action-button.js";
import { Callout } from "../components/callout.js";
import { DetailRows } from "../components/detail-rows.js";
import { EmailLayout } from "../components/email-layout.js";
import { formatBillingDate, formatPrice } from "../email.utils.js";

type SubscriptionResumedEmailProps = {
  name: string;
  planName: string;
  priceInCents: number;
  billingPeriod: string;
  renewsOn: number | null;
};

export const SubscriptionResumedEmail = ({
  name,
  planName,
  priceInCents,
  billingPeriod,
  renewsOn,
}: SubscriptionResumedEmailProps) => {
  return (
    <EmailLayout
      preview={`Your ${planName} plan will renew as usual`}
      eyebrow="Subscription"
      heading="Your subscription is back on"
    >
      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        Hi {name}, the scheduled cancellation of your {planName} plan was called off. Billing continues as normal.
      </Text>

      <DetailRows
        rows={[
          { label: "Plan", value: planName },
          { label: "Price", value: `${formatPrice(priceInCents)} / ${billingPeriod}` },
          { label: "Next charge", value: formatBillingDate(renewsOn) },
        ]}
      />

      <Callout tone="success">Nothing changes for you — your files and limits stay exactly as they are.</Callout>

      <ActionButton href={`${config.frontendBaseUrl}/settings/billing`}>Manage your subscription</ActionButton>
    </EmailLayout>
  );
};

SubscriptionResumedEmail.PreviewProps = {
  name: "Wasif",
  planName: "Pro",
  priceInCents: 50000,
  billingPeriod: "month",
  renewsOn: 1758000000,
} satisfies SubscriptionResumedEmailProps;

export default SubscriptionResumedEmail;
