import { Text } from "react-email";
import { config } from "../../../config/index.js";
import { ActionButton } from "../components/action-button.js";
import { EmailLayout } from "../components/email-layout.js";

type DriveSyncFailedEmailProps = {
  name: string;
  connectorName: string;
  accountEmail: string;
};

export const DriveSyncFailedEmail = ({ name, connectorName, accountEmail }: DriveSyncFailedEmailProps) => {
  return (
    <EmailLayout
      preview={`Syncing ${connectorName} ran into a problem`}
      eyebrow="Connected apps"
      heading="Google Drive sync failed"
    >
      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        Hi {name}, the last sync of <strong className="text-foreground-strong">{connectorName}</strong> ({accountEmail})
        didn't finish, so recent changes in Drive may not show up yet.
      </Text>

      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        We'll keep retrying automatically. You can also start a sync yourself from the Google Drive page.
      </Text>

      <ActionButton href={`${config.frontendBaseUrl}/google-drive`}>Open Google Drive</ActionButton>
    </EmailLayout>
  );
};

DriveSyncFailedEmail.PreviewProps = {
  name: "Wasif",
  connectorName: "Work Drive",
  accountEmail: "wasif@example.com",
} satisfies DriveSyncFailedEmailProps;

export default DriveSyncFailedEmail;
