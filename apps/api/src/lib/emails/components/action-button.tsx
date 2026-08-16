import { Button, Link, Section, Text } from "react-email";

type ActionButtonProps = {
  href: string;
  children: string;
};

export const ActionButton = ({ href, children }: ActionButtonProps) => {
  return (
    <Section className="my-[28px]">
      <Button
        href={href}
        className="box-border block rounded-[10px] bg-primary px-[24px] py-[14px] text-center text-[15px] font-semibold text-primary-foreground no-underline"
      >
        {children}
      </Button>
      <Text className="m-0 mt-[14px] text-center text-[12px] leading-[20px] text-muted-foreground">
        Or paste this link into your browser:{" "}
        <Link href={href} className="break-all text-primary-strong underline">
          {href}
        </Link>
      </Text>
    </Section>
  );
};
