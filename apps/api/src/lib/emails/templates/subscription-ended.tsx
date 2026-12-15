import { Text } from "react-email";
import { config } from "../../../config/index.js";
import { ActionButton } from "../components/action-button.js";
import { DetailRows } from "../components/detail-rows.js";
import { EmailLayout } from "../components/email-layout.js";
import { formatStorage } from "../email.utils.js";

type SubscriptionEndedEmailProps = {
  name: string;
  planName: string;
  freeStorageBytes: number;
};

export const SubscriptionEndedEmail = ({ name, planName, freeStorageBytes }: SubscriptionEndedEmailProps) => {
  return (
    <EmailLayout
      preview={`Your ${planName} plan has ended`}
      eyebrow="Subscription"
      heading={`Your ${planName} plan has ended`}
    >
      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        Hi {name}, your {planName} subscription is now closed and your account has moved to the Free plan. You will not
        be charged again.
      </Text>

      <DetailRows
        rows={[
          { label: "Previous plan", value: planName },
          { label: "Current plan", value: "Free" },
          { label: "Storage", value: formatStorage(freeStorageBytes) },
        ]}
      />

      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        Your files are still here. Resubscribe whenever you want your old limits back.
      </Text>

      <ActionButton href={`${config.frontendBaseUrl}/settings/billing`}>Choose a plan</ActionButton>
    </EmailLayout>
  );
};

SubscriptionEndedEmail.PreviewProps = {
  name: "Wasif",
  planName: "Pro",
  freeStorageBytes: 3 * 1024 * 1024 * 1024,
} satisfies SubscriptionEndedEmailProps;

export default SubscriptionEndedEmail;
