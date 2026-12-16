import { type ComponentProps, createElement, type ReactElement } from "react";
import { AnnouncementEmail } from "./templates/announcement.js";
import { DriveDisconnectedEmail } from "./templates/drive-disconnected.js";
import { DriveSyncFailedEmail } from "./templates/drive-sync-failed.js";
import { EmailChangedEmail } from "./templates/email-changed.js";
import { NewDeviceLoginEmail } from "./templates/new-device-login.js";
import { OTPVerificationEmail } from "./templates/otp-verification.js";
import { PasswordChangedEmail } from "./templates/password-changed.js";
import { PaymentFailedEmail } from "./templates/payment-failed.js";
import { PaymentReceivedEmail } from "./templates/payment-received.js";
import { StorageAlmostFullEmail } from "./templates/storage-almost-full.js";
import { SubscriptionActivatedEmail } from "./templates/subscription-activated.js";
import { SubscriptionCancelScheduledEmail } from "./templates/subscription-cancel-scheduled.js";
import { SubscriptionEndedEmail } from "./templates/subscription-ended.js";
import { SubscriptionResumedEmail } from "./templates/subscription-resumed.js";
import { VideoFailedEmail } from "./templates/video-failed.js";
import { VideoReadyEmail } from "./templates/video-ready.js";
import { WelcomeEmail } from "./templates/welcome.js";
import { APP_NAME } from "./theme.js";

const emailTemplates = {
  announcement: (props: ComponentProps<typeof AnnouncementEmail>) => ({
    subject: props.title,
    react: createElement(AnnouncementEmail, props),
  }),
  welcome: (props: ComponentProps<typeof WelcomeEmail>) => ({
    subject: `Welcome to ${APP_NAME}`,
    react: createElement(WelcomeEmail, props),
  }),
  otpVerification: (props: ComponentProps<typeof OTPVerificationEmail>) => ({
    subject: `${props.otp} is your verification code`,
    react: createElement(OTPVerificationEmail, props),
  }),
  passwordChanged: (props: ComponentProps<typeof PasswordChangedEmail>) => ({
    subject: "Your password was changed",
    react: createElement(PasswordChangedEmail, props),
  }),
  emailChanged: (props: ComponentProps<typeof EmailChangedEmail>) => ({
    subject: "Your email address was changed",
    react: createElement(EmailChangedEmail, props),
  }),
  newDeviceLogin: (props: ComponentProps<typeof NewDeviceLoginEmail>) => ({
    subject: "A new device signed in to your account",
    react: createElement(NewDeviceLoginEmail, props),
  }),
  subscriptionActivated: (props: ComponentProps<typeof SubscriptionActivatedEmail>) => ({
    subject: props.previousPlanName ? `You moved to ${props.planName}` : `Your ${props.planName} plan is active`,
    react: createElement(SubscriptionActivatedEmail, props),
  }),
  subscriptionCancelScheduled: (props: ComponentProps<typeof SubscriptionCancelScheduledEmail>) => ({
    subject: `Your ${props.planName} plan will not renew`,
    react: createElement(SubscriptionCancelScheduledEmail, props),
  }),
  subscriptionResumed: (props: ComponentProps<typeof SubscriptionResumedEmail>) => ({
    subject: `Your ${props.planName} plan will renew as usual`,
    react: createElement(SubscriptionResumedEmail, props),
  }),
  subscriptionEnded: (props: ComponentProps<typeof SubscriptionEndedEmail>) => ({
    subject: `Your ${props.planName} plan has ended`,
    react: createElement(SubscriptionEndedEmail, props),
  }),
  paymentFailed: (props: ComponentProps<typeof PaymentFailedEmail>) => ({
    subject: `Action needed: payment failed for ${props.planName}`,
    react: createElement(PaymentFailedEmail, props),
  }),
  paymentReceived: (props: ComponentProps<typeof PaymentReceivedEmail>) => ({
    subject: `Payment received for ${props.planName}`,
    react: createElement(PaymentReceivedEmail, props),
  }),
  videoReady: (props: ComponentProps<typeof VideoReadyEmail>) => ({
    subject: `${props.fileName} is ready to watch`,
    react: createElement(VideoReadyEmail, props),
  }),
  videoFailed: (props: ComponentProps<typeof VideoFailedEmail>) => ({
    subject: `We couldn't process ${props.fileName}`,
    react: createElement(VideoFailedEmail, props),
  }),
  storageAlmostFull: (props: ComponentProps<typeof StorageAlmostFullEmail>) => ({
    subject: "Your storage is almost full",
    react: createElement(StorageAlmostFullEmail, props),
  }),
  driveDisconnected: (props: ComponentProps<typeof DriveDisconnectedEmail>) => ({
    subject: `Reconnect ${props.connectorName} to keep syncing`,
    react: createElement(DriveDisconnectedEmail, props),
  }),
  driveSyncFailed: (props: ComponentProps<typeof DriveSyncFailedEmail>) => ({
    subject: `Syncing ${props.connectorName} failed`,
    react: createElement(DriveSyncFailedEmail, props),
  }),
};

export type EmailName = keyof typeof emailTemplates;

export type SendEmailPayload = {
  [Name in EmailName]: {
    name: Name;
    to: string | string[];
    props: Parameters<(typeof emailTemplates)[Name]>[0];
  };
}[EmailName];

export const buildEmail = ({ name, props }: SendEmailPayload) => {
  const template = emailTemplates[name] as (props: unknown) => { subject: string; react: ReactElement };
  return template(props);
};
