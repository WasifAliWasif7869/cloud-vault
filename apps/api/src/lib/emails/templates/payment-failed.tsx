import { Link, Text } from "react-email";
import { config } from "../../../config/index.js";
import type { UserCardType } from "../../../db/models/user.model.js";
import { ActionButton } from "../components/action-button.js";
import { Callout } from "../components/callout.js";
import { DetailRows } from "../components/detail-rows.js";
import { EmailLayout } from "../components/email-layout.js";
import { formatCard, formatPrice } from "../email.utils.js";

type PaymentFailedEmailProps = {
  name: string;
  planName: string;
  amountInCents: number;
  card: UserCardType | null;
  invoiceUrl: string | null;
};

const billingSettingsUrl = `${config.frontendBaseUrl}/settings/billing`;

export const PaymentFailedEmail = ({ name, planName, amountInCents, card, invoiceUrl }: PaymentFailedEmailProps) => {
  return (
    <EmailLayout
      preview={`We could not charge your card for ${planName}`}
      eyebrow="Action needed"
      heading="Your payment did not go through"
    >
      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        Hi {name}, we could not collect the latest payment for your {planName} plan. Stripe will retry automatically,
        but updating your card now is the fastest fix.
      </Text>

      <DetailRows
        rows={[
          { label: "Plan", value: planName },
          { label: "Amount due", value: formatPrice(amountInCents) },
          { label: "Card on file", value: formatCard(card) },
        ]}
      />

      <Callout tone="destructive">
        If the retries do not succeed, your subscription will be cancelled and your account will return to the Free
        plan.
      </Callout>

      {invoiceUrl ? (
        <>
          <ActionButton href={invoiceUrl}>Pay this invoice</ActionButton>
          <Text className="m-0 text-[13px] leading-[20px] text-muted-foreground">
            That payment link stops working once the invoice is paid or cancelled. If it does, update your card from{" "}
            <Link href={billingSettingsUrl} className="text-primary-strong underline">
              your billing settings
            </Link>{" "}
            instead.
          </Text>
        </>
      ) : (
        <ActionButton href={billingSettingsUrl}>Update payment method</ActionButton>
      )}
    </EmailLayout>
  );
};

PaymentFailedEmail.PreviewProps = {
  name: "Wasif",
  planName: "Pro",
  amountInCents: 50000,
  card: { brand: "visa", last4: "4242", expMonth: 4, expYear: 2030 },
  invoiceUrl: "https://invoice.stripe.com/i/acct_123/test_abc123",
} satisfies PaymentFailedEmailProps;

export default PaymentFailedEmail;
