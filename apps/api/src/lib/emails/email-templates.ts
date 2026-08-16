import { type ComponentProps, createElement, type ReactElement } from "react";
import { EmailChangedEmail } from "./templates/email-changed.js";
import { NewDeviceLoginEmail } from "./templates/new-device-login.js";
import { OTPVerificationEmail } from "./templates/otp-verification.js";
import { PasswordChangedEmail } from "./templates/password-changed.js";
import { WelcomeEmail } from "./templates/welcome.js";
import { APP_NAME } from "./theme.js";

const emailTemplates = {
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
