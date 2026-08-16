import { Section, Text } from "react-email";
import { EmailLayout } from "./components/email-layout.js";

type EmailChangedEmailProps = {
  name: string;
  previousEmail: string;
  newEmail: string;
};

export const EmailChangedEmail = ({ name, previousEmail, newEmail }: EmailChangedEmailProps) => {
  return (
    <EmailLayout preview="Your account email was changed" heading="Your email was changed">
      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        Hi {name}, the email address on your account was just updated. Sign in with the new address from now on.
      </Text>

      <Section className="my-[24px] rounded-[12px] border border-solid border-border bg-surface-strong px-[20px] py-[18px]">
        <Text className="m-0 text-[12px] uppercase tracking-[0.6px] text-muted-foreground">Previous</Text>
        <Text className="m-0 mt-[4px] text-[14px] text-foreground line-through">{previousEmail}</Text>
        <Text className="m-0 mt-[16px] text-[12px] uppercase tracking-[0.6px] text-muted-foreground">New</Text>
        <Text className="m-0 mt-[4px] text-[14px] font-semibold text-foreground-strong">{newEmail}</Text>
      </Section>

      <Section className="rounded-[10px] border border-solid border-border bg-destructive-muted px-[16px] py-[12px]">
        <Text className="m-0 text-[13px] leading-[20px] text-destructive">
          If you did not make this change, secure your account immediately.
        </Text>
      </Section>
    </EmailLayout>
  );
};

EmailChangedEmail.PreviewProps = {
  name: "Wasif",
  previousEmail: "old@example.com",
  newEmail: "new@example.com",
} satisfies EmailChangedEmailProps;

export default EmailChangedEmail;
