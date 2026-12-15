import { Text } from "react-email";
import { config } from "../../../config/index.js";
import type { GeoLocation } from "../../../lib/geo-location.js";
import type { DeviceDetails } from "../../../middleware/device.middleware.js";
import { ActionButton } from "../components/action-button.js";
import { Callout } from "../components/callout.js";
import { DetailRows } from "../components/detail-rows.js";
import { EmailLayout } from "../components/email-layout.js";
import { formatDevice, formatLocation, formatSignedInAt } from "../email.utils.js";

type NewDeviceLoginEmailProps = {
  name: string;
  deviceDetails: DeviceDetails;
  geo: GeoLocation | null;
  signedInAt: number;
};

export const NewDeviceLoginEmail = ({ name, deviceDetails, geo, signedInAt }: NewDeviceLoginEmailProps) => {
  const details = [
    { label: "Device", value: formatDevice(deviceDetails) },
    { label: "Location", value: formatLocation(geo) },
    { label: "IP address", value: deviceDetails.ip ?? "Unknown" },
    { label: "Signed in at", value: formatSignedInAt(signedInAt, geo?.timezone ?? null) },
  ];

  return (
    <EmailLayout preview="A new device just signed in" eyebrow="Security alert" heading="A new device signed in">
      <Text className="m-0 text-[15px] leading-[24px] text-foreground">
        Hi {name}, your account was just signed in on a device we are showing below.
      </Text>

      <DetailRows rows={details} />

      <Callout tone="destructive">
        If this was not you, change your password immediately and sign out every other device.
      </Callout>

      <ActionButton href={`${config.frontendBaseUrl}/settings/security`}>Review active sessions</ActionButton>
    </EmailLayout>
  );
};

NewDeviceLoginEmail.PreviewProps = {
  name: "Wasif",
  deviceDetails: {
    ip: "203.0.113.42",
    ua: "Mozilla/5.0",
    browser: { name: "Chrome", version: "141.0.0.0", major: "141" },
    os: { name: "macOS", version: "26.5" },
    device: { type: null, vendor: "Apple", model: "Macintosh" },
    engine: { name: "Blink", version: "141.0.0.0" },
    cpu: { architecture: "arm64" },
  },
  geo: {
    ip: "203.0.113.42",
    city: "Lahore",
    region: "Punjab",
    country: "PK",
    countryName: "Pakistan",
    postal: "54000",
    latitude: 31.5204,
    longitude: 74.3587,
    timezone: "Asia/Karachi",
    org: "Example ISP",
  },
  signedInAt: 1755380000000,
} satisfies NewDeviceLoginEmailProps;

export default NewDeviceLoginEmail;
