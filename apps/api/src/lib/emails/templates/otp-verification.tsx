import { Section, Text } from "react-email";
import { OTP_EXPIRY_TIME } from "../../../config/constants.js";
import { Callout } from "../components/callout.js";
import { EmailLayout } from "../components/email-layout.js";

type OTPVerificationEmailProps = {
  otp: string;
};

const EXPIRY_MINUTES = Math.round(OTP_EXPIRY_TIME / 60000);

export const OTPVerificationEmail = ({ otp }: OTPVerificationEmailProps) => {
  return (
    <EmailLayout
      preview={`${otp} is your verification code`}
      previewAsTitle={false}
      eyebrow="Verification code"
      heading="Verify your email"
    >
      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        Use the code below to confirm your email address and continue.
      </Text>

      <Section className="my-[24px] rounded-[14px] border border-solid border-border-strong bg-surface-strong py-[28px] text-center">
        <Text className="m-0 pl-[12px] font-mono text-[36px] font-bold leading-[44px] tracking-[12px] text-foreground-strong">
          {otp}
        </Text>
        <Text className="m-0 mt-[12px] text-[12px] leading-[18px] text-muted-foreground">
          Expires in {EXPIRY_MINUTES} minutes
        </Text>
      </Section>

      <Callout tone="warning">Never share this code. We will never ask you for it by email, chat, or phone.</Callout>

      <Text className="m-0 text-[13px] leading-[20px] text-muted-foreground">
        If you did not request this code, you can safely ignore this email.
      </Text>
    </EmailLayout>
  );
};

OTPVerificationEmail.PreviewProps = {
  otp: "482913",
} satisfies OTPVerificationEmailProps;

export default OTPVerificationEmail;
