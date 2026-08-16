import { Button, Section, Text } from "react-email";
import { config } from "../../config/index.js";
import { EmailLayout } from "./components/email-layout.js";
import { APP_NAME } from "./theme.js";

type WelcomeEmailProps = {
  name: string;
};

export const WelcomeEmail = ({ name }: WelcomeEmailProps) => {
  return (
    <EmailLayout preview={`Welcome to ${APP_NAME}`} heading={`Welcome, ${name}`}>
      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        Your {APP_NAME} account is ready. You can upload files, organise them into folders, and reach them from any
        device.
      </Text>

      <Section className="my-[24px]">
        <Button
          href={`${config.frontendBaseUrl}/dashboard`}
          className="box-border block rounded-[10px] bg-primary px-[24px] py-[14px] text-center text-[15px] font-semibold text-primary-foreground no-underline"
        >
          Go to your dashboard
        </Button>
      </Section>

      <Section className="rounded-[12px] border border-solid border-border bg-surface-strong px-[20px] py-[18px]">
        <Text className="m-0 text-[13px] font-semibold text-foreground-strong">Getting started</Text>
        <Text className="m-0 mt-[10px] text-[13px] leading-[22px] text-foreground">
          Drag files straight into the dashboard to upload them.
        </Text>
        <Text className="m-0 mt-[6px] text-[13px] leading-[22px] text-foreground">
          Connect Google Drive to sync everything you already have.
        </Text>
        <Text className="m-0 mt-[6px] text-[13px] leading-[22px] text-foreground">
          Trashed files stay recoverable before they are removed for good.
        </Text>
      </Section>

      <Text className="m-0 mt-[24px] text-[13px] leading-[20px] text-muted-foreground">
        Need a hand? Just reply to this email.
      </Text>
    </EmailLayout>
  );
};

WelcomeEmail.PreviewProps = {
  name: "Wasif",
} satisfies WelcomeEmailProps;

export default WelcomeEmail;
