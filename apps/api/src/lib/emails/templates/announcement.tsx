import { Text } from "react-email";
import { config } from "../../../config/index.js";
import { ActionButton } from "../components/action-button.js";
import { EmailLayout } from "../components/email-layout.js";

type AnnouncementEmailProps = {
  name: string;
  title: string;
  message: string;
};

export const AnnouncementEmail = ({ name, title, message }: AnnouncementEmailProps) => {
  return (
    <EmailLayout preview={title} eyebrow="Announcement" heading={title}>
      <Text className="m-0 text-[15px] leading-[24px] text-foreground">Hi {name},</Text>
      <Text className="m-0 text-[15px] leading-[24px] whitespace-pre-line text-foreground">{message}</Text>
      <ActionButton href={config.frontendBaseUrl}>Open CloudVault</ActionButton>
    </EmailLayout>
  );
};

AnnouncementEmail.PreviewProps = {
  name: "Wasif",
  title: "Scheduled maintenance on Saturday",
  message: "CloudVault will be unavailable for about 30 minutes on Saturday at 02:00 UTC while we upgrade our servers.",
} satisfies AnnouncementEmailProps;

export default AnnouncementEmail;
