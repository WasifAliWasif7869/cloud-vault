import { Section, Text } from "react-email";
import { OTP_EXPIRY_TIME } from "../../config/constants.js";
import { EmailLayout } from "./components/email-layout.js";

type OTPVerificationEmailProps = {
  otp: string;
};

const EXPIRY_MINUTES = Math.round(OTP_EXPIRY_TIME / 60000);

export const OTPVerificationEmail = ({ otp }: OTPVerificationEmailProps) => {
  return (
    <EmailLayout preview={`${otp} is your verification code`} previewAsTitle={false} heading="Verify your email">
      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        Use the code below to confirm your email address and continue.
      </Text>

      <Section className="my-[24px] rounded-[12px] border border-solid border-border-strong bg-surface-strong py-[24px] text-center">
        <Text className="m-0 font-mono text-[34px] font-bold tracking-[10px] text-foreground-strong">{otp}</Text>
        <Text className="m-0 mt-[10px] text-[12px] text-muted-foreground">Expires in {EXPIRY_MINUTES} minutes</Text>
      </Section>

      <Section className="rounded-[10px] border border-solid border-border bg-warning-muted px-[16px] py-[12px]">
        <Text className="m-0 text-[13px] leading-[20px] text-warning">
          Never share this code. We will never ask you for it by email, chat, or phone.
        </Text>
      </Section>

      <Text className="m-0 mt-[24px] text-[13px] leading-[20px] text-muted-foreground">
        If you did not request this code, you can safely ignore this email.
      </Text>
    </EmailLayout>
  );
};

OTPVerificationEmail.PreviewProps = {
  otp: "482913",
} satisfies OTPVerificationEmailProps;

export default OTPVerificationEmail;
