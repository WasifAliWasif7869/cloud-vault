import { Text } from "react-email";
import { config } from "../../../config/index.js";
import { ActionButton } from "../components/action-button.js";
import { Callout } from "../components/callout.js";
import { EmailLayout } from "../components/email-layout.js";

type PasswordChangedEmailProps = {
  name: string;
  signedOutOtherDevices: boolean;
};

export const PasswordChangedEmail = ({ name, signedOutOtherDevices }: PasswordChangedEmailProps) => {
  return (
    <EmailLayout preview="Your password was changed" eyebrow="Security alert" heading="Your password was changed">
      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        Hi {name}, the password on your account was just updated.
      </Text>

      {signedOutOtherDevices ? (
        <Callout tone="success">All of your other devices were signed out. Only this device stays signed in.</Callout>
      ) : (
        <Callout>Your other devices are still signed in. You can sign them out from your account settings.</Callout>
      )}

      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        If this was not you, secure your account right away.
      </Text>

      <ActionButton href={`${config.frontendBaseUrl}/settings/security`}>Review active sessions</ActionButton>
    </EmailLayout>
  );
};

PasswordChangedEmail.PreviewProps = {
  name: "Wasif",
  signedOutOtherDevices: true,
} satisfies PasswordChangedEmailProps;

export default PasswordChangedEmail;
