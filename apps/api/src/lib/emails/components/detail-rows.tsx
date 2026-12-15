import { Hr, Section, Text } from "react-email";

type DetailRowsProps = {
  rows: { label: string; value: string }[];
};

export const DetailRows = ({ rows }: DetailRowsProps) => {
  return (
    <Section className="my-[24px] rounded-[12px] border border-solid border-border bg-surface-strong px-[20px] py-[18px]">
      {rows.map(({ label, value }, index) => (
        <Section key={label}>
          {index > 0 && <Hr className="my-[16px] w-full border-0 border-t border-solid border-t-border" />}
          <Text className="m-0 text-[11px] font-semibold uppercase leading-[16px] tracking-[1.2px] text-muted-foreground">
            {label}
          </Text>
          <Text className="m-0 mt-[6px] font-mono text-[14px] leading-[20px] text-foreground-strong">{value}</Text>
        </Section>
      ))}
    </Section>
  );
};
