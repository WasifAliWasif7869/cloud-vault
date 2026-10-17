import type { ReactNode } from "react";
import {
  Body,
  Column,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Row,
  Section,
  Tailwind,
  Text,
} from "react-email";
import { config } from "../../../config/index.js";
import { APP_NAME, emailTheme } from "../theme.js";

type EmailLayoutProps = {
  preview: string;
  previewAsTitle?: boolean;
  eyebrow: string;
  heading: string;
  children: ReactNode;
};

export const EmailLayout = ({ preview, previewAsTitle = true, eyebrow, heading, children }: EmailLayoutProps) => {
  return (
    <Html lang="en" dir="ltr">
      <Tailwind theme={emailTheme}>
        <Head />
        <Body className="m-0 bg-background p-0 font-sans">
          <Preview useTitleTag={previewAsTitle}>{preview}</Preview>
          <Container className="mx-auto w-full max-w-[600px] px-[16px] py-[40px]">
            <Section className="pb-[24px]">
              <Row>
                <Column className="w-[40px] align-middle">
                  <Link href={config.frontendBaseUrl}>
                    <Img
                      src={`${config.frontendBaseUrl}/logo.svg`}
                      width="40"
                      height="40"
                      alt={`${APP_NAME} home`}
                      className="block rounded-[10px]"
                    />
                  </Link>
                </Column>
                <Column className="pl-[12px] align-middle">
                  <Link
                    href={config.frontendBaseUrl}
                    className="text-[17px] font-semibold tracking-[-0.2px] text-foreground-strong no-underline"
                  >
                    {APP_NAME}
                  </Link>
                </Column>
              </Row>
            </Section>

            <Section className="rounded-[16px] border border-solid border-border bg-surface px-[32px] py-[32px]">
              <Text className="m-0 text-[11px] font-semibold uppercase leading-[16px] tracking-[1.4px] text-primary-strong">
                {eyebrow}
              </Text>
              <Heading
                as="h1"
                className="m-0 mt-[10px] text-[24px] font-bold leading-[32px] tracking-[-0.4px] text-foreground-strong"
              >
                {heading}
              </Heading>
              <Hr className="my-[20px] w-full border-0 border-t border-solid border-t-border" />
              {children}
            </Section>

            <Section className="px-[8px] pt-[28px] text-center">
              <Text className="m-0 text-[12px] leading-[20px] text-muted-foreground">
                You are receiving this email because of activity on your {APP_NAME} account. You can choose which
                emails you get under Notifications in your account settings.
              </Text>
              <Text className="m-0 mt-[10px] text-[12px] leading-[20px] text-muted-foreground">
                <Link href={config.frontendBaseUrl} className="text-muted-foreground underline">
                  {APP_NAME}
                </Link>
                {" · "}
                <Link href={`${config.frontendBaseUrl}/settings`} className="text-muted-foreground underline">
                  Account settings
                </Link>
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};
