import { Text } from "react-email";
import { config } from "../../../config/index.js";
import { ActionButton } from "../components/action-button.js";
import { Callout } from "../components/callout.js";
import { EmailLayout } from "../components/email-layout.js";

type DriveDisconnectedEmailProps = {
  name: string;
  connectorName: string;
  accountEmail: string;
  reason: string;
};

export const DriveDisconnectedEmail = ({ name, connectorName, accountEmail, reason }: DriveDisconnectedEmailProps) => {
  return (
    <EmailLayout
      preview={`${connectorName} needs to be reconnected`}
      eyebrow="Connected apps"
      heading="Google Drive was disconnected"
    >
      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        Hi {name}, we lost access to <strong className="text-foreground-strong">{connectorName}</strong> ({accountEmail}
        ), so its files are no longer syncing.
      </Text>

      <Callout tone="warning">{reason}</Callout>

      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        Reconnect the account to pick up where syncing left off.
      </Text>

      <ActionButton href={`${config.frontendBaseUrl}/google-drive`}>Reconnect Google Drive</ActionButton>
    </EmailLayout>
  );
};

DriveDisconnectedEmail.PreviewProps = {
  name: "Wasif",
  connectorName: "Work Drive",
  accountEmail: "wasif@example.com",
  reason: "Google Drive access was revoked. Please reconnect your account.",
} satisfies DriveDisconnectedEmailProps;

export default DriveDisconnectedEmail;
