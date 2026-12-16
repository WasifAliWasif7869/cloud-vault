import { Text } from "react-email";
import { config } from "../../../config/index.js";
import type { UserCardType } from "../../../db/models/user.model.js";
import { ActionButton } from "../components/action-button.js";
import { DetailRows } from "../components/detail-rows.js";
import { EmailLayout } from "../components/email-layout.js";
import { formatBillingDate, formatCard, formatPrice } from "../email.utils.js";

type PaymentReceivedEmailProps = {
  name: string;
  planName: string;
  amountInCents: number;
  card: UserCardType | null;
  renewsOn: number | null;
};

export const PaymentReceivedEmail = ({ name, planName, amountInCents, card, renewsOn }: PaymentReceivedEmailProps) => {
  return (
    <EmailLayout
      preview={`Payment received for ${planName}`}
      eyebrow="Receipt"
      heading="Thanks — your payment went through"
    >
      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        Hi {name}, your {planName} plan renewed successfully. Nothing else is needed from you.
      </Text>

      <DetailRows
        rows={[
          { label: "Plan", value: planName },
          { label: "Amount paid", value: formatPrice(amountInCents) },
          { label: "Paid with", value: formatCard(card) },
          { label: "Next charge", value: formatBillingDate(renewsOn) },
        ]}
      />

      <ActionButton href={`${config.frontendBaseUrl}/settings/billing`}>View billing details</ActionButton>
    </EmailLayout>
  );
};

PaymentReceivedEmail.PreviewProps = {
  name: "Wasif",
  planName: "Pro",
  amountInCents: 50000,
  card: { brand: "visa", last4: "4242", expMonth: 4, expYear: 2030 },
  renewsOn: 1758000000,
} satisfies PaymentReceivedEmailProps;

export default PaymentReceivedEmail;
