import { render } from "react-email";
import { Resend } from "resend";
import { config } from "../config/index.js";
import { buildEmail, type SendEmailPayload } from "./emails/email-templates.js";

const resend = new Resend(config.resendApiKey);

export const sendMail = async (payload: SendEmailPayload) => {
  const { subject, react } = buildEmail(payload);
  const [html, text] = await Promise.all([render(react), render(react, { plainText: true })]);

  const response = await resend.emails.send({ from: config.resendFromEmail, to: payload.to, subject, html, text });
  if (response.error) {
    throw new Error(`Resend rejected the "${payload.name}" email: ${response.error.message}`);
  }
  return response.data;
};
