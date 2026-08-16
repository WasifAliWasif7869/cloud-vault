import type { ReactElement } from "react";
import { render } from "react-email";
import { Resend } from "resend";
import { config } from "../config/index.js";
import { tryFn } from "./global-functions.js";

const resend = new Resend(config.resendApiKey);

type SendMailOptions = {
  to: string | string[];
  subject: string;
  react: ReactElement;
};

export const sendMail = async ({ to, subject, react }: SendMailOptions) => {
  const [renderError, content] = await tryFn(async () => ({
    html: await render(react),
    text: await render(react, { plainText: true }),
  }));
  if (renderError) {
    console.error(renderError);
    return null;
  }

  const [error, response] = await tryFn(() =>
    resend.emails.send({ from: config.resendFromEmail, to, subject, html: content.html, text: content.text }),
  );
  if (error) {
    console.error(error);
    return null;
  }
  if (response.error) {
    console.error(response.error);
    return null;
  }
  return response.data;
};
