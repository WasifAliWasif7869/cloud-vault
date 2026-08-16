import { Column, Row, Section, Text } from "react-email";
import { config } from "../../../config/index.js";
import { ActionButton } from "../components/action-button.js";
import { EmailLayout } from "../components/email-layout.js";
import { APP_NAME } from "../theme.js";

type WelcomeEmailProps = {
  name: string;
};

const GETTING_STARTED_STEPS = [
  "Drag files straight into the dashboard to upload them.",
  "Connect Google Drive to sync everything you already have.",
  "Trashed files stay recoverable before they are removed for good.",
];

export const WelcomeEmail = ({ name }: WelcomeEmailProps) => {
  return (
    <EmailLayout preview={`Welcome to ${APP_NAME}`} eyebrow="Getting started" heading={`Welcome, ${name}`}>
      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        Your {APP_NAME} account is ready. You can upload files, organise them into folders, and reach them from any
        device.
      </Text>

      <ActionButton href={`${config.frontendBaseUrl}/dashboard`}>Go to your dashboard</ActionButton>

      <Section className="rounded-[12px] border border-solid border-border bg-surface-strong px-[20px] py-[18px]">
        <Text className="m-0 text-[11px] font-semibold uppercase leading-[16px] tracking-[1.2px] text-muted-foreground">
          Three things to try first
        </Text>
        {GETTING_STARTED_STEPS.map((step, index) => (
          <Row key={step} className="mt-[14px]">
            <Column className="w-[24px] align-top">
              <Text className="m-0 font-mono text-[13px] font-semibold leading-[22px] text-primary-strong">
                {index + 1}
              </Text>
            </Column>
            <Column className="align-top">
              <Text className="m-0 text-[13px] leading-[22px] text-foreground">{step}</Text>
            </Column>
          </Row>
        ))}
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
