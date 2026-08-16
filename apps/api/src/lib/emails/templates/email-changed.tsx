import { Hr, Section, Text } from "react-email";
import { config } from "../../../config/index.js";
import { ActionButton } from "../components/action-button.js";
import { Callout } from "../components/callout.js";
import { EmailLayout } from "../components/email-layout.js";
import { maskEmail } from "../email.utils.js";

type EmailChangedEmailProps = {
  name: string;
  previousEmail: string;
  newEmail: string;
};

export const EmailChangedEmail = ({ name, previousEmail, newEmail }: EmailChangedEmailProps) => {
  return (
    <EmailLayout
      preview="Your account email was changed"
      eyebrow="Security alert"
      heading="Your email address was changed"
    >
      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        Hi {name}, the email address on your account was just updated. Sign in with the new address from now on.
      </Text>

      <Section className="my-[24px] rounded-[12px] border border-solid border-border bg-surface-strong px-[20px] py-[18px]">
        <Text className="m-0 text-[11px] font-semibold uppercase leading-[16px] tracking-[1.2px] text-muted-foreground">
          Previous address
        </Text>
        <Text className="m-0 mt-[6px] font-mono text-[14px] leading-[20px] text-muted-foreground line-through">
          {maskEmail(previousEmail)}
        </Text>
        <Hr className="my-[16px] w-full border-0 border-t border-solid border-t-border" />
        <Text className="m-0 text-[11px] font-semibold uppercase leading-[16px] tracking-[1.2px] text-muted-foreground">
          New address
        </Text>
        <Text className="m-0 mt-[6px] font-mono text-[14px] font-semibold leading-[20px] text-foreground-strong">
          {maskEmail(newEmail)}
        </Text>
      </Section>

      <Callout tone="destructive">If you did not make this change, secure your account immediately.</Callout>

      <ActionButton href={`${config.frontendBaseUrl}/settings/security`}>Review account security</ActionButton>
    </EmailLayout>
  );
};

EmailChangedEmail.PreviewProps = {
  name: "Wasif",
  previousEmail: "old@example.com",
  newEmail: "new@example.com",
} satisfies EmailChangedEmailProps;

export default EmailChangedEmail;
