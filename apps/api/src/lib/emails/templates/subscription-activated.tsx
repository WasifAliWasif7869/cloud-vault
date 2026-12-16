import { Text } from "react-email";
import { config } from "../../../config/index.js";
import { ActionButton } from "../components/action-button.js";
import { DetailRows } from "../components/detail-rows.js";
import { EmailLayout } from "../components/email-layout.js";
import { formatBillingDate, formatPrice, formatStorage } from "../email.utils.js";

type SubscriptionActivatedEmailProps = {
  name: string;
  planName: string;
  previousPlanName: string | null;
  storageBytes: number;
  priceInCents: number;
  billingPeriod: string;
  renewsOn: number | null;
};

export const SubscriptionActivatedEmail = ({
  name,
  planName,
  previousPlanName,
  storageBytes,
  priceInCents,
  billingPeriod,
  renewsOn,
}: SubscriptionActivatedEmailProps) => {
  const isPlanChange = Boolean(previousPlanName);

  return (
    <EmailLayout
      preview={`Your ${planName} plan is active`}
      eyebrow="Subscription"
      heading={isPlanChange ? `You moved to ${planName}` : `Your ${planName} plan is active`}
    >
      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        {isPlanChange
          ? `Hi ${name}, your plan changed from ${previousPlanName} to ${planName}. The new limits apply right away.`
          : `Hi ${name}, your ${planName} plan is now active and every feature is unlocked.`}
      </Text>

      <DetailRows
        rows={[
          { label: "Plan", value: planName },
          { label: "Storage", value: formatStorage(storageBytes) },
          { label: "Price", value: `${formatPrice(priceInCents)} / ${billingPeriod}` },
          { label: "Renews on", value: formatBillingDate(renewsOn) },
        ]}
      />

      <ActionButton href={`${config.frontendBaseUrl}/settings/billing`}>Manage your subscription</ActionButton>
    </EmailLayout>
  );
};

SubscriptionActivatedEmail.PreviewProps = {
  name: "Wasif",
  planName: "Pro",
  previousPlanName: null,
  storageBytes: 100 * 1024 * 1024 * 1024,
  priceInCents: 50000,
  billingPeriod: "month",
  renewsOn: 1758000000,
} satisfies SubscriptionActivatedEmailProps;

export default SubscriptionActivatedEmail;
