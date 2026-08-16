import { Button, Section, Text } from "react-email";
import { config } from "../../config/index.js";
import { EmailLayout } from "./components/email-layout.js";

type PasswordChangedEmailProps = {
  name: string;
  signedOutOtherDevices: boolean;
};

export const PasswordChangedEmail = ({ name, signedOutOtherDevices }: PasswordChangedEmailProps) => {
  return (
    <EmailLayout preview="Your password was changed" heading="Your password was changed">
      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        Hi {name}, the password on your account was just updated.
      </Text>

      {signedOutOtherDevices ? (
        <Section className="my-[24px] rounded-[12px] border border-solid border-border bg-success-muted px-[20px] py-[16px]">
          <Text className="m-0 text-[13px] leading-[22px] text-success">
            All of your other devices were signed out. Only this device stays signed in.
          </Text>
        </Section>
      ) : (
        <Section className="my-[24px] rounded-[12px] border border-solid border-border bg-surface-strong px-[20px] py-[16px]">
          <Text className="m-0 text-[13px] leading-[22px] text-foreground">
            Your other devices are still signed in. You can sign them out from your account settings.
          </Text>
        </Section>
      )}

      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        If this was not you, secure your account right away.
      </Text>

      <Section className="my-[24px]">
        <Button
          href={`${config.frontendBaseUrl}/settings/security`}
          className="box-border block rounded-[10px] bg-primary px-[24px] py-[14px] text-center text-[15px] font-semibold text-primary-foreground no-underline"
        >
          Review active sessions
        </Button>
      </Section>
    </EmailLayout>
  );
};

PasswordChangedEmail.PreviewProps = {
  name: "Wasif",
  signedOutOtherDevices: true,
} satisfies PasswordChangedEmailProps;

export default PasswordChangedEmail;
