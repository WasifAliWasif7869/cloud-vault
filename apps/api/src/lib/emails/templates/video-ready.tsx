import { Text } from "react-email";
import { config } from "../../../config/index.js";
import { ActionButton } from "../components/action-button.js";
import { EmailLayout } from "../components/email-layout.js";

type VideoReadyEmailProps = {
  name: string;
  fileName: string;
};

export const VideoReadyEmail = ({ name, fileName }: VideoReadyEmailProps) => {
  return (
    <EmailLayout preview={`${fileName} is ready to watch`} eyebrow="Files" heading="Your video is ready">
      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        Hi {name}, <strong className="text-foreground-strong">{fileName}</strong> has finished processing and is ready
        to stream on any device.
      </Text>

      <ActionButton href={`${config.frontendBaseUrl}/my-files`}>Open my files</ActionButton>
    </EmailLayout>
  );
};

VideoReadyEmail.PreviewProps = {
  name: "Wasif",
  fileName: "Holiday 2026.mp4",
} satisfies VideoReadyEmailProps;

export default VideoReadyEmail;
