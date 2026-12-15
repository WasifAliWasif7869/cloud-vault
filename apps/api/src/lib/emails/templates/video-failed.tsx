import { Text } from "react-email";
import { config } from "../../../config/index.js";
import { ActionButton } from "../components/action-button.js";
import { Callout } from "../components/callout.js";
import { EmailLayout } from "../components/email-layout.js";

type VideoFailedEmailProps = {
  name: string;
  fileName: string;
};

export const VideoFailedEmail = ({ name, fileName }: VideoFailedEmailProps) => {
  return (
    <EmailLayout preview={`We couldn't process ${fileName}`} eyebrow="Files" heading="Your video couldn't be processed">
      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        Hi {name}, we weren't able to prepare <strong className="text-foreground-strong">{fileName}</strong> for
        streaming.
      </Text>

      <Callout tone="warning">
        Your original file is safe and can still be downloaded. You can retry processing from the file's menu, or
        re-upload it if the file may be damaged.
      </Callout>

      <ActionButton href={`${config.frontendBaseUrl}/my-files`}>Open my files</ActionButton>
    </EmailLayout>
  );
};

VideoFailedEmail.PreviewProps = {
  name: "Wasif",
  fileName: "Holiday 2026.mp4",
} satisfies VideoFailedEmailProps;

export default VideoFailedEmail;
