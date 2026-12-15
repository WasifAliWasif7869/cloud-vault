import { Text } from "react-email";
import { config } from "../../../config/index.js";
import { formatBytes } from "../../global-functions.js";
import { ActionButton } from "../components/action-button.js";
import { Callout } from "../components/callout.js";
import { DetailRows } from "../components/detail-rows.js";
import { EmailLayout } from "../components/email-layout.js";

type StorageAlmostFullEmailProps = {
  name: string;
  usedBytes: number;
  totalBytes: number;
};

export const StorageAlmostFullEmail = ({ name, usedBytes, totalBytes }: StorageAlmostFullEmailProps) => {
  const percent = Math.min(100, Math.floor((usedBytes / totalBytes) * 100));

  return (
    <EmailLayout
      preview={`You've used ${percent}% of your storage`}
      eyebrow="Storage"
      heading="Your storage is almost full"
    >
      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        Hi {name}, you've used {percent}% of the storage on your plan.
      </Text>

      <DetailRows
        rows={[
          { label: "Used", value: formatBytes(usedBytes) },
          { label: "Plan limit", value: formatBytes(totalBytes) },
          { label: "Remaining", value: formatBytes(Math.max(totalBytes - usedBytes, 0)) },
        ]}
      />

      <Callout tone="warning">
        Once you run out of space, new uploads will be blocked. Free up space by emptying your trash or deleting files
        you no longer need, or upgrade your plan for more room.
      </Callout>

      <ActionButton href={`${config.frontendBaseUrl}/my-files`}>Manage my files</ActionButton>
    </EmailLayout>
  );
};

StorageAlmostFullEmail.PreviewProps = {
  name: "Wasif",
  usedBytes: 4.6 * 1024 ** 3,
  totalBytes: 5 * 1024 ** 3,
} satisfies StorageAlmostFullEmailProps;

export default StorageAlmostFullEmail;
