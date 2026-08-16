import type { ReactNode } from "react";
import { Body, Container, Head, Heading, Html, Img, Link, Preview, Section, Tailwind, Text } from "react-email";
import { config } from "../../../config/index.js";
import { APP_NAME, emailTheme } from "../theme.js";

type EmailLayoutProps = {
  preview: string;
  previewAsTitle?: boolean;
  heading: string;
  children: ReactNode;
};

export const EmailLayout = ({ preview, previewAsTitle = true, heading, children }: EmailLayoutProps) => {
  return (
    <Html lang="en" dir="ltr">
      <Tailwind theme={emailTheme}>
        <Head />
        <Body className="m-0 bg-background p-0 font-sans">
          <Preview useTitleTag={previewAsTitle}>{preview}</Preview>
          <Container className="mx-auto w-full max-w-[600px] px-[16px] py-[40px]">
            <Section className="pb-7 text-center">
              <Link href={config.frontendBaseUrl}>
                <Img
                  src={`${config.frontendBaseUrl}/logo.svg`}
                  width="48"
                  height="48"
                  alt={`${APP_NAME} home`}
                  className="mx-auto rounded-[12px]"
                />
              </Link>
              <Text className="m-0 mt-[12px] text-[15px] font-semibold tracking-[0.4px] text-foreground-strong">
                {APP_NAME}
              </Text>
            </Section>

            <Section className="rounded-[16px] border border-solid border-border bg-surface px-[32px] py-[32px]">
              <Heading as="h1" className="m-0 mb-[16px] text-[24px] font-bold leading-[32px] text-foreground-strong">
                {heading}
              </Heading>
              {children}
            </Section>

            <Section className="px-[16px] pt-[24px] text-center">
              <Text className="m-0 text-[12px] leading-[20px] text-muted-foreground">
                You are receiving this email because of activity on your {APP_NAME} account.
              </Text>
              <Text className="m-0 mt-[8px] text-[12px] leading-[20px] text-muted-foreground">
                <Link href={config.frontendBaseUrl} className="text-muted-foreground underline">
                  {APP_NAME}
                </Link>
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};
